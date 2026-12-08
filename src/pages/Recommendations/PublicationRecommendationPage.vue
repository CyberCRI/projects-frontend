<script setup lang="ts">
import { getPublicationsRecommendationsForUser } from '~/api/v2/recommendations.service'
import type { QueryFilterDocument } from 'shared-projects-frontend/models'
import { researchDocumentSkeleton } from '~/skeletons/crisalid.skeletons'
import { factoryPagination } from '~/skeletons/base.skeletons'
import ListFilter from '~/components/base/ListFilter.vue'
import Recommendation from '~/layouts/Recommendation.vue'

const organizationCode = useOrganizationCode()

const { query } = useQuery<QueryFilterDocument>({
  modules: 'none',
  search: '',
})

const {
  status,
  data: documents,
  pagination,
} = getPublicationsRecommendationsForUser(organizationCode, {
  query,
  default: () => factoryPagination(researchDocumentSkeleton),
})
</script>

<template>
  <Recommendation :title="$t('home.cards.publications')" :help="$t('home.cards.publications-help')">
    <template #filters>
      <ListFilter v-model="query.search" :pagination="pagination" :auto-fusion="false" />
    </template>
    {{ JSON.stringify(query) }}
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
