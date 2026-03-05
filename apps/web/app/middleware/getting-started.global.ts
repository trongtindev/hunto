export default defineNuxtRouteMiddleware((to) => {
  // Only runs client-side (SSR is false, but guard explicitly anyway)
  if (import.meta.server) return;

  const printersStore = usePrintersStore();

  // Wait until the plugin has hydrated the store before acting
  if (!printersStore.hydrated) return;

  const GETTING_STARTED = '/getting-started';

  if (printersStore.isEmpty && to.path !== GETTING_STARTED) {
    return navigateTo(GETTING_STARTED);
  }

  // If printers exist and user tries to visit getting-started, send them home
  if (!printersStore.isEmpty && to.path === GETTING_STARTED) {
    return navigateTo('/');
  }
});
