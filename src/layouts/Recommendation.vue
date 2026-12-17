<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    notice?: string
  }>(),
  {
    notice: null,
  }
)

useLpiHead2({
  title: computed(() => props.title),
})
</script>

<template>
  <div class="page-section-wide page-top recommendation-page">
    <LayoutTab :title="title" :notice="notice">
      <template #filters>
        <slot name="filters" />
      </template>

      <div class="recommendations-contents">
        <slot />
      </div>
    </LayoutTab>
  </div>
</template>

<style lang="scss" scoped>
.recommendations-contents {
  margin-bottom: 1rem;
}

.recommendations-info {
  font-style: italic;
  margin: auto;
}
</style>
