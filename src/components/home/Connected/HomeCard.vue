<script setup lang="ts">
import type { Color } from '~/models/utils'

const props = withDefaults(
  defineProps<{
    color?: 'transparent' | Color
    backgroundColor?: 'transparent' | Color | string
  }>(),
  {
    backgroundColor: 'transparent',
    color: 'primary',
  }
)

const backgroundcolorcss = computed(() => {
  if (props.backgroundColor.startsWith('#')) {
    return props.backgroundColor
  }
  return `var(--${props.backgroundColor})`
})
</script>

<template>
  <div class="card">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.card {
  border-radius: variables.$border-radius-m;

  --border-color: v-bind(`var(--${color}) `);
  --background-color: v-bind(backgroundcolorcss);

  border: 2px solid var(--border-color);
  background-color: var(--background-color);
  width: 100%;
  height: 100%;
}
</style>
