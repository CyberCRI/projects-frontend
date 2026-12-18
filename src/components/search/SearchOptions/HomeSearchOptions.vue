<template>
  <div class="search-block">
    <div class="search-container">
      <div class="search-group">
        <SearchOptionDropDown v-model:selected-section="selectedSection" />
        <SearchInput
          v-model="selectedQuery"
          class="search-input has-sections"
          full
          :placeholder="$t('browse.placeholder')"
          @delete-query="selectedQuery = ''"
          @keyup.enter="search"
        />
        <LpiButton
          class="search-button"
          :label="$t('browse.page-title')"
          data-test="search-input-button"
          @click="search"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SearchOptionDropDown from '~/components/search/SearchOptionDropDown/SearchOptionDropDown.vue'
import type { AllSearchSections } from '~/components/search/Filters/useSectionFilters'
import { ALL_SECTION_KEY } from '~/components/search/Filters/useSectionFilters'
import SearchInput from '~/components/base/form/SearchInput.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import analytics from '~/analytics'

const emit = defineEmits<{
  search: [
    {
      search: string
      types: string
    },
  ]
}>()
const selectedQuery = ref('')
const selectedSection = ref<AllSearchSections>(ALL_SECTION_KEY)

const search = () => {
  const types =
    selectedSection.value && selectedSection.value !== 'all' ? selectedSection.value : null
  analytics.project.search({ source: 'home', search: selectedQuery.value || null, types })
  emit('search', {
    search: selectedQuery.value,
    types,
  })
}
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.search-block {
  margin: 0;
  padding: variables.$space-m 0;
  width: 100%;
}

.search-container {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  flex-direction: unset;

  .search-group {
    display: flex;
    flex-direction: column;
    align-items: center;

    @media (min-width: variables.$min-tablet) {
      flex-direction: row;
      width: 100%;
      justify-content: center;

      .search-button {
        margin-left: variables.$space-l;
      }
    }
  }
}

.search-input {
  margin-bottom: variables.$space-m;
  width: variables.pxtorem(600px); // drop is 250px so 350 + 250 = 600

  @media (max-width: variables.$min-tablet) {
    width: 100%;
  }

  @media (min-width: variables.$min-tablet) {
    margin-block: 0;

    &.has-sections :deep(.search-input) {
      border-top-left-radius: 0 !important;
      border-bottom-left-radius: 0;
    }
  }

  &.has-sections {
    max-width: variables.pxtorem(350px);
  }
}
</style>
