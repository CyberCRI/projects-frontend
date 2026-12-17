<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    date: Date | string
    options?: Intl.DateTimeFormatOptions
  }>(),
  {
    options: () => ({
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  }
)

const { locale } = useNuxtI18n()

const dateShow = computed(() =>
  new Date(props.date).toLocaleDateString(locale.value, props.options)
)
</script>

<template>
  <time class="card-date skeletons-text" :datetime="date.toString()">
    {{ dateShow }}
  </time>
</template>

<style lang="scss" scoped>
.card-date {
  font-style: italic;
  opacity: 0.7;
}
</style>
