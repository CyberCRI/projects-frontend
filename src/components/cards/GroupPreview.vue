<template>
  <BaseCard
    :to="{
      name: 'groupSnapshot',
      params: {
        groupIdOrSlug: group.slug || group.id,
      },
    }"
    :image="group.header_image"
    :default-picture="DEFAULT_GROUP_PATATOID"
    :title="group.$t.name"
    :tags="group.tags"
    :to-tags="{
      name: 'GroupSearch',
      query: {
        section: 'groups',
      },
    }"
    :content="group.$t.short_description"
    :extra="extra"
  >
    <template #extra>
      <SimilarityInfo
        v-if="showSimilarity && isGoodSimilarScore(group.similarity)"
        :similarity="group.similarity"
      />
      <div class="badge-list">
        <template v-for="(count, name) in group.modules">
          <BadgeItem
            v-if="count"
            :key="name"
            :icon-name="GROUP_MODULE_ICON[name]"
            :title="$t(GROUP_MODULE_TITLE[name], { count })"
            :label="count.toString()"
          />
        </template>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { TranslatedPeopleGroupModel } from 'shared-projects-frontend/models'
import { GROUP_MODULE_ICON, GROUP_MODULE_TITLE } from '~/functs/constants'
import SimilarityInfo from '~/components/cards/SimilarityInfo.vue'
import BadgeItem from '~/components/base/BadgeItem.vue'
import BaseCard from '~/components/cards/BaseCard.vue'
import { isGoodSimilarScore } from '~/functs/similars'

withDefaults(
  defineProps<{
    group: TranslatedPeopleGroupModel
    extra?: boolean
    showSimilarity?: boolean
  }>(),
  { extra: true, showSimilarity: true }
)
</script>

<style lang="scss" scoped>
.badge-list {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  align-items: flex-start;
  justify-content: center;
}
</style>
