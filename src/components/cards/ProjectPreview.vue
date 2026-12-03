<template>
  <BaseCard
    :to="{
      name: 'ProjectSnapshot',
      params: {
        slugOrId: project.slug,
      },
    }"
    :image="project.header_image"
    :default-picture="DEFAULT_PROJECT_PATATOID"
    :title="project.$t.title"
    :content="project.$t.purpose"
    :tags="project.tags"
    :date="project.updated_at"
    :to-tags="{
      name: 'ProjectSearch',
      query: {
        section: 'projects',
      },
    }"
    :extra="extra"
  >
    <template #extra>
      <ProjectFollowIcon
        class="icon skeletons-background"
        :project="project"
        @follow="emit('refresh')"
        @unfollow="emit('refresh')"
      />
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { TranslatedProject } from 'shared-projects-frontend/models'
import BaseCard from '~/components/cards/BaseCard.vue'

import ProjectFollowIcon from '~/components/project/ProjectFollowIcon.vue'

withDefaults(
  defineProps<{
    project: TranslatedProject
    extra?: boolean
  }>(),
  { extra: true }
)

const emit = defineEmits(['refresh'])
</script>
