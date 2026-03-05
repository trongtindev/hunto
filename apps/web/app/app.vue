<script setup>
const colorMode = useColorMode();

const color = computed(() =>
  colorMode.value === 'dark' ? '#1b1718' : 'white',
);

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color },
  ],
  link: [{ rel: 'icon', href: '/favicon.ico' }],
  htmlAttrs: { lang: 'en' },
});

const title = 'Nuxt Starter Template';
const description =
  'A production-ready starter template powered by Nuxt UI. Build beautiful, accessible, and performant applications in minutes, not hours.';

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
});

// const printer = usePrinterStore();

onMounted(() => {
  // console.log(useI18n().locale.value);
  // useI18n().locale.value = 'en';
});
</script>

<template>
  <UApp>
    <UMain>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UMain>
    <!-- First-run loading dialog (no cache) -->
    <ConnectionProgressDialog />
  </UApp>
</template>
