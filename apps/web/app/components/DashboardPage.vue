<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="title">
        <template #title>
          <slot name="title" />
        </template>

        <template #right>
          <slot name="right" />
          <AddonSlot id="navbar:right" />
          <AppHeaderActions />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <slot />
    </template>
  </UDashboardPanel>
</template>
