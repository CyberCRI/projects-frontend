<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    help?: string
  }>(),
  {
    help: null,
  }
)

useLpiHead2({
  title: computed(() => props.title),
})
</script>

<template>
  <div class="page-section-wide page-top recommendation-page">
    <LayoutTab :title="title" :notice="help">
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
  width: 75%;
  margin: auto;
}
</style>
