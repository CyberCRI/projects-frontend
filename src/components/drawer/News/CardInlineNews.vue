<script setup lang="ts">
import type { TranslatedNews } from 'shared-projects-frontend/models'
import BaseCardInline from '~/components/drawer/BaseCardInline.vue'
import { DEFAULT_NEWS_PATATOID } from '~/composables/usePatatoids'

defineProps<{
  news: TranslatedNews
}>()

const attrs = useAttrs()
</script>

<template>
  <BaseCardInline
    :label="news.$t.title"
    :image="news.header_image"
    :description="news.content"
    :default-picture="DEFAULT_NEWS_PATATOID"
    :data-test="`news-card-${news.$t.title}`"
    v-bind="attrs"
  />
</template>
