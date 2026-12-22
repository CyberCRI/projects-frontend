<template>
  <BaseCard
    :to="{
      name: 'NewsPage',
      params: {
        slugOrId: news.id,
      },
    }"
    :image="news.header_image"
    :default-picture="DEFAULT_NEWS_PATATOID"
    :title="news.$t.title"
    :date="news.updated_at"
    :content="news.$t.content"
    :extra="extra"
  />
</template>

<script setup lang="ts">
import type { TranslatedNews } from 'shared-projects-frontend/models'
import BaseCard from '~/components/cards/BaseCard.vue'

withDefaults(
  defineProps<{
    news: TranslatedNews
    extra?: boolean
  }>(),
  { extra: false }
)
</script>
