<script setup lang="ts">
import { getPublicationsRecommendationsForUser } from '~/api/v2/recommendations.service'
import { researchDocumentSkeleton } from '~/skeletons/crisalid.skeletons'
import BaseModuleHeader from '~/components/modules/BaseModuleHeader.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import Recommendation from '~/layouts/Recommendation.vue'

const organizationCode = useOrganizationCode()

const {
  status,
  data: documents,
  pagination,
} = getPublicationsRecommendationsForUser(organizationCode, {
  query: {
    modules: 'none',
  },
  default: () => factoryPagination(researchDocumentSkeleton),
})
</script>

<template>
  <Recommendation :title="$t('home.cards.publications')" :help="$t('home.cards.publications-help')">
    <BaseModuleHeader :editable="false" :pagination="pagination" />
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container">
        <ResearcherDocument
          v-for="document in documents"
          :key="document.id"
          document-type="publications"
          :document="document"
          :similar="false"
          class="document"
        />
      </div>
      <NothingHere v-if="documents.length === 0" class="m-auto" />

      <PaginationButtonsV2 :pagination="pagination" />
    </FetchLoader>
  </Recommendation>
</template>

<style lang="scss" scoped>
.document {
  border: 0;
}
</style>
