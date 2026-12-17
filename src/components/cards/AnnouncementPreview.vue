<template>
  <BaseCard
    :to="{
      name: 'projectAnnouncements',
      params: { slugOrId: project.slug || project.id },
      hash: `#announcement:${announcement.id}`,
    }"
    :image="project.header_image"
    :default-picture="DEFAULT_PROJECT_PATATOID"
    :title="announcement.$t.title"
    :content="announcement.$t.description"
    :short-content="announcementType"
    :tags="project.tags"
    :date="announcement.updated_at"
    :to-tags="{
      name: 'ProjectSearch',
      query: {
        section: 'projects',
      },
    }"
    :extra="extra"
  ></BaseCard>
</template>

<script setup lang="ts">
import type { TranslatedAnnouncement, TranslatedProject } from 'shared-projects-frontend/models'
import BaseCard from '~/components/cards/BaseCard.vue'

const props = withDefaults(
  defineProps<{
    announcement: TranslatedAnnouncement
    project?: TranslatedProject
    extra?: boolean
  }>(),
  { extra: false, project: null }
)

const { t } = useNuxtI18n()

const project = computed(() => props.project || props.announcement.project)

const announcementType = computed(() =>
  props.announcement.type !== 'na' ? t(`recruit.${props.announcement.type}`) : null
)
</script>
