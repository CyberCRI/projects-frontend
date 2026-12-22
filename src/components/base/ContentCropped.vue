<script setup lang="ts">
import type { Component } from 'nuxt/schema'

withDefaults(
  defineProps<{
    is?: string | Component
  }>(),
  {
    is: 'p',
  }
)
const contentRef = useTemplateRef<HTMLElement>('content')
const maxlines = ref(1)

onResizeElement(
  () => {
    if (!contentRef.value) return

    const style = getComputedStyle(contentRef.value)
    const lineHeight = parseFloat(style.lineHeight)

    if (!lineHeight) return

    maxlines.value = Math.max(1, Math.floor(contentRef.value.clientHeight / lineHeight))
  },
  contentRef,
  { immediate: true }
)
</script>

<template>
  <component
    :is="is"
    ref="content"
    class="content-cropped"
    :style="{ '-webkit-line-clamp': maxlines }"
  >
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.content-cropped {
  min-height: 0;
  margin: 0;
  overflow: hidden;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: v-bind(maxlines);
  line-clamp: v-bind(maxlines);
}
</style>
