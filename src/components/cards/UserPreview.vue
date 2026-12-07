<template>
  <BaseCard
    :to="{
      name: 'ProfileUser',
      params: {
        userIdOrSlug: user.slug || user.id,
      },
    }"
    :image="user.profile_picture"
    :default-picture="DEFAULT_USER_PATATOID"
    :title="fullName"
    :short-content="user.$t.job"
    :tags="tags"
    :to-tags="{
      name: 'PeopleSearch',
      query: {
        section: 'people',
      },
    }"
    :content="content"
    :extra="extra"
  />
</template>

<script setup lang="ts">
import type { TranslatedUserModel } from 'shared-projects-frontend/models'
import { useUserFullName } from '~/composables/user/useUserFullName'
import BaseCard from '~/components/cards/BaseCard.vue'
import { getFirstTextNotEmpty } from '~/functs/tiptap'

const props = withDefaults(
  defineProps<{
    user: TranslatedUserModel
    extra?: boolean
  }>(),
  { extra: false }
)

const fullName = useUserFullName(computed(() => props.user))

// return research tags
const tags = computed(() => {
  if (props.user.researcher) {
    return (props.user.researcher.domains || []).map((domain) => domain.domain)
  }
  return []
})

const content = computed(
  () => getFirstTextNotEmpty([props.user.$t.short_description, props.user.$t.description]) || ''
)
</script>
