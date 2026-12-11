<script setup lang="ts">
import ResearcherDocument from '~/components/profile/modules/Documents/ResearcherDocument.vue'
import { getPublicationsRecommendationsForUser } from '~/api/v2/recommendations.service'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { researchDocumentSkeleton } from '~/skeletons/crisalid.skeletons'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()

const { status, data: documents } = getPublicationsRecommendationsForUser(organizationCode, {
  paginationConfig: {
    limit: props.limit,
  },
  query: {
    serializer: 'light',
  },
  default: () => factoryPagination(researchDocumentSkeleton, props.limit),
})
</script>

<template>
  <FetchLoader :status="status" skeleton only-error>
    <HomeCardPreview
      v-if="documents.length"
      :title="$t('home.cards.publications')"
      :help="$t('home.cards.publications-help')"
      :see-more="{ name: 'PublicationRecommendationPage' }"
    >
      <div class="list-container">
        <ResearcherDocument
          v-for="document in documents"
          :key="document.id"
          document-type="publications"
          :document="document"
          :similar="false"
          show-similarity
          class="document"
        />
      </div>
    </HomeCardPreview>
  </FetchLoader>
</template>

<style lang="scss" scoped>
.document {
  border: 0;
}
</style>
