<script setup lang="ts">
import type { TranslatedEventModel } from 'shared-projects-frontend/models'
import BaseCardInline from '~/components/drawer/BaseCardInline.vue'
import { DEFAULT_EVENT_PATATOID } from '~/composables/usePatatoids'

defineProps<{
  event: TranslatedEventModel
}>()

const attrs = useAttrs()
</script>

<template>
  <BaseCardInline
    :label="event.$t.title"
    :description="event.content"
    :default-picture="DEFAULT_EVENT_PATATOID"
    :data-test="`event-card-${event.$t.title}`"
    v-bind="attrs"
  />
</template>
