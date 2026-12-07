<script setup lang="ts">
import HelpField from '~/components/base/form/HelpField.vue'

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
    <h1 class="page-title">
      {{ title }}
    </h1>
    <div v-if="help" class="recommendations-info">
      <HelpField :description="help" />
    </div>

    <div class="recommendations-contents">
      <slot />
    </div>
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
