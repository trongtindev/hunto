import type {
  ConsoleFormatter,
  ConsoleFormatterRegistry,
  ConsoleLineFormat,
  ConsoleLogLevel,
  GcodeLogEntry,
} from '@tiller/shared';

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

const addonFormatters: ConsoleFormatter[] = [];

/**
 * Global console formatter registry.
 * Provided to the Nuxt app via `provide('consoleFormatter', consoleFormatterRegistry)`
 * so addons can register their own formatters.
 */
export const consoleFormatterRegistry: ConsoleFormatterRegistry = {
  register(formatter: ConsoleFormatter): void {
    addonFormatters.unshift(formatter); // newest registration = highest priority
  },

  format(entry: GcodeLogEntry): ConsoleLineFormat {
    for (const formatter of addonFormatters) {
      const result = formatter(entry);
      if (result !== null) return result;
    }
    // Ultimate fallback — plain log line
    return { level: 'log', text: entry.message };
  },
};

// ---------------------------------------------------------------------------
// Level → style mapping (used by ConsoleLogEntry)
// ---------------------------------------------------------------------------

export const LEVEL_CLASSES: Record<ConsoleLogLevel, string> = {
  command: 'text-primary',
  error:   'text-error',
  warning: 'text-warning',
  info:    'text-muted',
  verbose: 'text-muted opacity-70',
  log:     'text-foreground',
};

export const LEVEL_PREFIX: Record<ConsoleLogLevel, string> = {
  command: '> ',
  error:   '',
  warning: '',
  info:    '',
  verbose: '',
  log:     '',
};
