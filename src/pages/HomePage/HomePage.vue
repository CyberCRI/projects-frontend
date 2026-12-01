<script setup lang="ts">
import HomePageConnected from '~/pages/HomePage/HomePageConnected.vue'
import HomePageAnnymous from '~/pages/HomePage/HomePageAnnymous.vue'
import useUsersStore from '@/stores/useUsers'
const usersStore = useUsersStore()
</script>

<template>
  <div class="home-container">
    <HomePageConnected v-if="usersStore.isConnected" />
    <HomePageAnnymous v-else />
  </div>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.home-container {
  // add 4rem padding top to avoid home-navbar
  margin: 4rem 0;
  padding: 0 4rem;
}
</style>
