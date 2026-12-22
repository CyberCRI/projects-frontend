<template>
  <article class="profile-documents">
    <span class="icon-container skeletons-text">
      <PushPinSvg />
      {{ t(`researcher.document_types.${document.document_type}`) }}
    </span>
    <h2 class="skeletons-text">{{ document.$t.title }}</h2>
    <div class="skeletons-text">
      <span v-for="(author, idx) in document.contributors" :key="author.id">
        <!-- if author.user isa projectsUser, create a nuxtlink to go to the user -->
        <NuxtLink
          v-if="author.user?.slug || author.user?.id"
          class="profile-document-contributor"
          :to="{
            name: 'ProfileUser',
            params: { userIdOrSlug: author.user.slug || author.user.id },
          }"
        >
          <strong>{{ author.display_name }}</strong>
        </NuxtLink>
        <span v-else class="profile-document-contributor">
          {{ author.display_name }}
        </span>
        <!-- add comas if users is upper than 2, and add "and" beetwen last contributors -->
        <span v-if="idx + 2 < document.contributors.length">,</span>
        <span v-else-if="idx + 2 === document.contributors.length">
          {{ ` ${t('common.and')} ` }}
        </span>
      </span>
    </div>
    <p class="profile-document-description skeletons-text" :class="{ preview: preview }">
      {{ document.$t.description }}
    </p>
    <DateTime
      v-if="document.publication_date"
      :date="document.publication_date"
      :options="{
        year: 'numeric',
        month: 'long',
      }"
    />
    <div class="doc-sources-container">
      <IdentifierLink
        v-for="identifier in document.identifiers"
        :key="identifier.id"
        :identifier="identifier"
        type="document"
      />
    </div>
    <BaseModuleButton
      v-if="similar && (isNil(document.modules.similars) || document.modules.similars > 0)"
      :data-test="`see-more-${document.id}`"
      class="no-padding reset-btn"
      btn-icon="ArrowRight"
      :label="`${document.modules.similars || ''} ${t(`profile.${documentType}-similars`)}`"
      @click="emit('similar', document)"
    />
    <SimilarityInfo
      v-if="showSimilarity && isGoodSimilarScore(document.similarity)"
      :similarity="document.similarity"
    />
  </article>
</template>

<script setup lang="ts">
import type {
  ResearcherDocumentType,
  TranslatedResearcherDocument,
} from 'shared-projects-frontend/models'

import IdentifierLink from '~/components/profile/modules/Documents/IdentifierLink.vue'
import SimilarityInfo from '~/components/cards/SimilarityInfo.vue'
import { isGoodSimilarScore } from '~/functs/similars'
import DateTime from '~/components/base/DateTime.vue'
import PushPinSvg from '~/assets/svg/pushpin.svg'
import { isNil } from 'es-toolkit'

const { t } = useNuxtI18n()
const emit = defineEmits(['similar'])

withDefaults(
  defineProps<{
    document: TranslatedResearcherDocument
    documentType: ResearcherDocumentType
    preview?: boolean
    similar?: boolean
    showSimilarity?: boolean
  }>(),
  { similar: true, preview: false, showSimilarity: false }
)
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.icon-container {
  display: flex;
  align-items: center;
  justify-content: start;
  gap: 0.4rem;
  font-weight: 700;
  color: variables.$primary;
  text-transform: capitalize;
  letter-spacing: -0.1;
}

.profile-documents {
  border-radius: 5px;
  padding: 0.2rem;
  transition: background-color 0.25s ease;
}

.profile-document-contributor {
  font-weight: bold;
  font-size: 0.9rem;
  padding-left: 0.2rem;
}

// if is a link, add correct color and underline
a.profile-document-contributor {
  color: variables.$primary-dark;
  text-decoration: underline;
}

span.profile-document-contributor {
  font-style: italic;
  font-weight: normal;
}

.profile-document-description {
  font-weight: 400;
  opacity: 0.75;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.profile-document-description.preview {
  -webkit-line-clamp: 2;
}

.doc-sources-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem;
  margin-top: 0.5rem;
}

.no-padding {
  padding: 0 !important;
}
</style>
