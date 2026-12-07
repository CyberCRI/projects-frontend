<script setup lang="ts">
import PaginationButtonsV2 from '~/components/base/navigation/PaginationButtonsV2.vue'
import { getUsersRecommendationsForUser } from '~/api/v2/recommendations.service'
import { factoryPagination } from '~/skeletons/base.skeletons'
import UserPreview from '~/components/cards/UserPreview.vue'
import NothingHere from '~/components/base/NothingHere.vue'
import Recommendation from '~/layouts/Recommendation.vue'
import { userSkeleton } from '~/skeletons/user.skeletons'

const organizationCode = useOrganizationCode()
const { status, data, pagination } = getUsersRecommendationsForUser(organizationCode, {
  query: {
    modules: 'none',
  },
  default: () => factoryPagination(userSkeleton, 10),
})
</script>

<template>
  <Recommendation :title="$t('home.cards.profiles')" :help="$t('home.cards.profiles-help')">
    <FetchLoader :status="status" only-error skeleton>
      <div class="list-container gap-8">
        <UserPreview v-for="user in data" :key="user.id" :user="user" />
        <NothingHere v-if="data.length === 0" class="m-auto" />
      </div>

      <PaginationButtonsV2 :pagination="pagination" />
    </FetchLoader>
  </Recommendation>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';
</style>
