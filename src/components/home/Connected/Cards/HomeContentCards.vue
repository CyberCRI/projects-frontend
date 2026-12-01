<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
</script>

<template>
  <div class="home-contents">
    <HomeCardPreview title="test-title" :to="{ name: 'Home' }" />
    <HomeCardPreview title="test-title" :to="{ name: 'Home' }" />
    <HomeCardPreview title="test-title" :to="{ name: 'Home' }" />
    <HomeCardPreview title="test-title" :to="{ name: 'Home' }" />
    <HomeCardPreview title="test-title" :to="{ name: 'Home' }" />
  </div>
</template>

<style lang="scss" scoped>
.home-contents {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
</style>
