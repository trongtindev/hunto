// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,

  modules: [
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@nuxt/fonts',
  ],

  imports: {
    dirs: ['../app/composables/**/*.ts'],
  },

  devtools: {
    enabled: true,
  },

  css: ['~/assets/css/main.css'],

  routeRules: {
    '/': { prerender: true },
  },

  typescript: {
    typeCheck: 'build',
    tsConfig: {
      compilerOptions: {
        verbatimModuleSyntax: true,
      },
    },
  },

  nitro: {
    preset: 'static',
  },

  // modules
  monacoEditor: {
    locale: 'en',
    componentName: {
      codeEditor: 'MonacoEditor',
      diffEditor: 'MonacoDiffEditor',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: [{ code: 'vi', file: 'vi.json' }],
    strategy: 'no_prefix',
  },

  // others
  experimental: { appManifest: false },

  compatibilityDate: '2025-01-15',
});
