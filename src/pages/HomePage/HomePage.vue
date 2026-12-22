<script setup lang="ts">
import HomePageConnected from '~/pages/HomePage/HomePageConnected.vue'
import HomePageAnnymous from '~/pages/HomePage/HomePageAnnymous.vue'
import useUsersStore from '@/stores/useUsers'
const usersStore = useUsersStore()
</script>

<template>
  <div class="home-container page-section-extra-wide page-top">
    <HomePageConnected v-if="usersStore.isConnected" />
    <HomePageAnnymous v-else />
  </div>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.home-container {
  padding: 0 4rem;
  margin-bottom: 1rem;

  @media screen and (max-width: variables.$min-desktop) {
    padding: 0 1rem;
  }
}
</style>
