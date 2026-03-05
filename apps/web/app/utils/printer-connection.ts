import {
  connectionManager,
  type NotificationInput,
  type PrinterConfig,
  type PrinterDevice,
} from '@tiller/shared';

function backoffDelay(attempt: number, baseMs: number, maxMs: number): number {
  return Math.min(baseMs * 2 ** attempt, maxMs);
}

/**
 * Re-fetch all live data for a printer (devices, service states, etc.) and
 * sync stores. Called on initial connect AND whenever the provider signals
 * stale data (e.g. Klippy restarted → `onRefreshData`).
 */
async function refreshData(
  config: PrinterConfig,
  devicesStore: ReturnType<typeof useDevicesStore>,
  serviceStateStore: ReturnType<typeof useServiceStateStore>,
): Promise<void> {
  const provider = connectionManager.get(config.id);
  if (!provider) return;

  // Clear stale service states so removed services don't linger after refresh.
  serviceStateStore.clear(config.id);

  try {
    const [devices] = await Promise.all([
      provider.fetchDevices(),
      provider.fetchServiceStates?.() ?? Promise.resolve(),
      provider.fetchProcStats?.() ?? Promise.resolve(),
    ]);
    // Fetch history before setDevices so charts are seeded immediately on mount
    await provider.fetchHistory?.().catch(() => {});
    devicesStore.setDevices(config.id, devices);
    logger.info(
      `[printer-connection] "${config.name}" refreshed ${devices.length} devices`,
    );
  } catch (err) {
    logger.error(
      `[printer-connection] "${config.name}" failed to refresh data:`,
      err,
    );
  }

  // Restore gcode console history from server store (best-effort)
  const consoleStore = useConsoleStore();
  try {
    const entries = await provider.fetchGcodeStore?.() ?? [];
    if (entries.length > 0) {
      consoleStore.seedHistory(config.id, entries);
    }
  } catch {
    // gcode_store not available — ignore
  }
}

/**
 * Attempt to connect a printer, scheduling exponential-backoff retries on
 * failure. Retries are cancelled automatically if the printer is removed.
 *
 * Two distinct paths:
 *   onError      (initial failure) → retry up to MAX_INIT_RETRIES, then give up
 *   onDisconnect (drop after success) → always retry with a capped delay
 */
export function connectWithRetry(
  config: PrinterConfig,
  printersStore: ReturnType<typeof usePrintersStore>,
  connectionStore: ReturnType<typeof useConnectionStore>,
  devicesStore: ReturnType<typeof useDevicesStore>,
  attempt: number = 0,
): void {
  const hostStatsStore = useHostStatsStore();
  const serviceStateStore = useServiceStateStore();
  const printerStateStore = usePrinterStateStore();
  // Guard: printer may have been deleted while a reconnect was pending
  if (!printersStore.findById(config.id)) {
    logger.info(
      `[printer-connection] "${config.name}" was removed — aborting reconnect`,
    );
    return;
  }

  const notificationsStore = useNotificationsStore();
  const settings = useSettingsStore().resolved().value;
  const MAX_INIT_RETRIES = settings['connection.maxInitRetries'];
  const BASE_DELAY_MS = settings['connection.reconnectDelay'];
  const MAX_DELAY_MS = settings['connection.maxReconnectDelay'];

  connectionManager.connect(config, {
    onConnecting() {
      connectionStore.setStatus(config.id, 'connecting');

      notificationsStore.notify({
        key: `printer:${config.id}:status`,
        type: 'info',
        title: config.name,
        description: 'Connecting…',
        persisted: false,
        source: 'connection',
      });
    },

    async onConnected() {
      logger.success(`[printer-connection] "${config.name}" connected`);
      connectionStore.setStatus(config.id, 'connected');

      notificationsStore.notify({
        key: `printer:${config.id}:status`,
        type: 'success',
        title: config.name,
        description: 'Connected',
        persisted: false,
        source: 'connection',
      });

      // Initial data sync after connection
      await refreshData(config, devicesStore, serviceStateStore);
    },

    // Initial connection failed → retry with backoff, up to MAX_INIT_RETRIES
    onError(message) {
      logger.warn(`[printer-connection] "${config.name}" error: ${message}`);

      if (attempt >= MAX_INIT_RETRIES) {
        logger.error(
          `[printer-connection] "${config.name}" gave up after ${MAX_INIT_RETRIES} attempts`,
        );
        connectionStore.setStatus(config.id, 'error', message, false);

        // Persist permanent error — the user must manually reconnect
        notificationsStore.notify({
          key: `printer:${config.id}:status`,
          type: 'error',
          title: config.name,
          description: `Could not connect: ${message}`,
          persisted: true,
          source: 'connection',
        });
        return;
      }

      if (!printersStore.findById(config.id)) return;

      const delay = backoffDelay(attempt, BASE_DELAY_MS, MAX_DELAY_MS);
      logger.info(
        `[printer-connection] "${config.name}" retrying in ${delay / 1000}s (${attempt + 1}/${MAX_INIT_RETRIES})`,
      );
      connectionStore.setStatus(config.id, 'error', message, true);

      notificationsStore.notify({
        key: `printer:${config.id}:status`,
        type: 'warning',
        title: config.name,
        description: `Connection failed — retrying (${attempt + 1}/${MAX_INIT_RETRIES})…`,
        persisted: false,
        source: 'connection',
        duration: delay,
      });

      connectionManager.scheduleReconnect(config.id, delay, () => {
        connectWithRetry(
          config,
          printersStore,
          connectionStore,
          devicesStore,
          attempt + 1,
        );
      });
    },

    // Established connection dropped → always reconnect (printer may have restarted)
    onDisconnect() {
      logger.warn(`[printer-connection] "${config.name}" disconnected`);
      connectionStore.setStatus(config.id, 'error');

      if (!printersStore.findById(config.id)) return;

      const delay = backoffDelay(0, BASE_DELAY_MS, MAX_DELAY_MS);

      notificationsStore.notify({
        key: `printer:${config.id}:status`,
        type: 'warning',
        title: config.name,
        description: 'Disconnected — reconnecting…',
        persisted: false,
        source: 'connection',
        duration: delay,
      });
      logger.info(
        `[printer-connection] "${config.name}" reconnecting in ${delay / 1000}s`,
      );
      connectionStore.setStatus(config.id, 'error', undefined, true);
      connectionManager.scheduleReconnect(config.id, delay, () => {
        connectWithRetry(
          config,
          printersStore,
          connectionStore,
          devicesStore,
          0,
        );
      });
    },

    // Provider signals that cached data is stale (e.g. Klippy restarted)
    async onRefreshData() {
      logger.info(
        `[printer-connection] "${config.name}" data refresh requested by provider`,
      );
      await refreshData(config, devicesStore, serviceStateStore);
    },

    // Provider-pushed notifications (e.g. Moonraker announcements)
    onNotification(input: NotificationInput) {
      notificationsStore.notify(input);
    },

    // Provider-dismissed notifications (e.g. dismissed Moonraker announcement)
    onDismissNotification(key: string) {
      notificationsStore.dismiss(key);
    },

    // Provider-pushed real-time device updates (e.g. Moonraker sensor updates)
    onDeviceUpdate(
      deviceId: string,
      value: any,
      extra?: Partial<PrinterDevice>,
    ) {
      const updates: Partial<PrinterDevice> =
        value !== undefined ? { value, ...extra } : { ...extra };
      devicesStore.updateDevice(config.id, deviceId, updates);
    },

    // Provider historical data loaded (e.g. Moonraker temperature_store)
    onHistoryLoad(deviceId, points) {
      devicesStore.seedHistory(config.id, deviceId, points);
    },

    // Provider-pushed host process stats (e.g. Moonraker notify_proc_stat_update)
    onProcStatUpdate(data) {
      hostStatsStore.update(config.id, data);
    },

    // Provider-pushed service state changes (e.g. Moonraker notify_service_state_changed)
    onServiceStateUpdate(services) {
      serviceStateStore.update(config.id, services);
    },

    // Provider-pushed print-job state (e.g. Moonraker notify_status_update → print_stats)
    onPrinterStateUpdate(patch) {
      printerStateStore.update(config.id, patch);
    },

    // Provider-pushed G-Code response line (e.g. Moonraker notify_gcode_response)
    onGcodeResponse(message: string) {
      useConsoleStore().addResponse(config.id, message);
    },
  });
}
