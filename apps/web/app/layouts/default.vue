<script setup lang="ts">
// uses
const navigationStore = useNavigationStore();
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      v-model:open="open"
      collapsible
      class="bg-elevated/25"
      :ui="{ body: 'pl-2 pr-2' }"
    >
      <template #header="{ collapsed }">
        <PrintersMenu :collapsed="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="filteredItems"
          orientation="vertical"
          tooltip
          popover
        />
      </template>
    </UDashboardSidebar>

    <!-- Main content area -->
    <slot />
  </UDashboardGroup>
</template>
