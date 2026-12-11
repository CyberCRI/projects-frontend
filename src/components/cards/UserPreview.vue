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
    :content="content"
    :tags="tags"
    :to-tags="{
      name: 'PeopleSearch',
      query: {
        section: 'people',
      },
    }"
    :extra="extra"
  >
    <template v-if="showSimilarity && isGoodSimilarScore(user.similarity)" #extra>
      <SimilarityInfo :similarity="user.similarity" />
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { TranslatedUserModel } from 'shared-projects-frontend/models'
import { useUserFullName } from '~/composables/user/useUserFullName'
import SimilarityInfo from '~/components/cards/SimilarityInfo.vue'
import BaseCard from '~/components/cards/BaseCard.vue'
import { isGoodSimilarScore } from '~/functs/similars'
import { getFirstTextNotEmpty } from '~/functs/tiptap'

const props = withDefaults(
  defineProps<{
    user: TranslatedUserModel
    extra?: boolean
    showSimilarity?: boolean
  }>(),
  { extra: false, showSimilarity: true }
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
