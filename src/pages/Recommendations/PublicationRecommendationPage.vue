<script setup lang="ts">
import ResearcherDocumentSimilars from '~/components/profile/modules/Documents/ResearcherDocumentSimilars.vue'
import type {
  QueryFilterDocument,
  TranslatedResearcherDocument,
} from 'shared-projects-frontend/models'
import { getPublicationsRecommendationsForUser } from '~/api/v2/recommendations.service'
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

const documentSelected = ref<TranslatedResearcherDocument | null>(null)
</script>

<template>
  <Recommendation
    :title="$t('home.cards.publications')"
    :notice="$t('home.cards.publications-help')"
  >
    <template #filters>
      <ListFilter v-model="query.search" :pagination="pagination" :auto-fusion="false" />
    </template>
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container">
        <ResearcherDocument
          v-for="document in documents"
          :key="document.id"
          document-type="publications"
          :document="document"
          show-similarity
          class="document"
          @similar="documentSelected = $event"
        />
      </div>
      <NothingHere v-if="documents.length === 0" class="m-auto" />

      <PaginationButtonsV2 :pagination="pagination" />
    </FetchLoader>

    <ResearcherDocumentSimilars
      :document="documentSelected"
      document-type="publications"
      @close="documentSelected = null"
    />
  </Recommendation>
</template>

<style lang="scss" scoped>
.document {
  border: 0;
}
</style>
