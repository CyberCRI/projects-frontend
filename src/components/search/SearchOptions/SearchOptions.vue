<template>
  <div class="search-block">
    <div class="search-container">
      <div class="search-group">
        <SearchInput
          v-model="search"
          class="search-input"
          :full="true"
          :placeholder="$t('browse.placeholder')"
          :debounce="300"
        />
      </div>
    </div>

    <SearchFilters
      ref="searchFilters"
      v-model:sort-by="sortBy"
      v-model:in-my-groups="inMyGroups"
      v-model:life-status="lifeStatus"
      :selected-section="selectedSection"
      :search="search"
      :query="query"
      :show-section-filter="showSectionFilter"
      :filter-black-list="filterBlackList"
      @update:selected-filters="setFilters"
      @update:selected-section="setSections"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ALL_LIFE_STATUSES,
  DEFAULT_SEARCH_SORT_BY,
  type LifeStatusChoice,
  PROJECT_LIFE_STATUSES,
  SEARCH_SORT_BY,
  type SearchQuery,
  type SearchSortBy,
  useSearchV2,
} from '~/composables/useSearch'
import type { AllSearchSections } from '~/components/search/Filters/useSectionFilters'
import SearchFilters from '~/components/search/Filters/SearchFilters.vue'
import type { QueryFilterSearch } from 'shared-projects-frontend/models'
import SearchInput from '~/components/base/form/SearchInput.vue'
import { debounce } from 'es-toolkit'
import analytics from '~/analytics'

const props = withDefaults(
  defineProps<{
    showSectionFilter?: boolean
    section?: AllSearchSections
    defaultQuery?: QueryFilterSearch
    // filters we dont want to show/edit but are still active (i.e. categories in category page)
    filterBlackList?: any[]
  }>(),
  {
    defaultQuery: null,
    showSectionFilter: false,
    section: null,
    filterBlackList: () => [],
  }
)

const emit = defineEmits<{
  onQuery: [QueryFilterSearch]
  onSearch: [string]
}>()

const selectedSection = ref(props.section)

const { query, setQuerys, setQuery, search } = useSearchV2(
  props.section && props.section !== 'all'
    ? { ...(props.defaultQuery || {}), types: [props.section] }
    : props.defaultQuery
)

const searchFiltersRef = useTemplateRef('searchFilters')
// this method is used by CategoriesPage and GroupsPage via a ref
const clearSelectedFilters = () => {
  searchFiltersRef.value?.clearSelectedFilters()
}
defineExpose({ clearSelectedFilters })

const setFilters = (f) => {
  setQuerys({
    ...query.value,
    ...(f || {}),
    types: selectedSection.value !== 'all' ? [selectedSection.value] : null,
  })
}

// sort mode and "in my groups" live in the query (and the url) like the filters,
// default values are removed (null) to keep the url clean.
// `sort_by` / `in_my_groups` are not declared in the shared QueryFilterSearch model
const setSearchQuery = setQuery as <K extends keyof SearchQuery>(
  key: K,
  value: SearchQuery[K] | null
) => void

const isSearchSortBy = (value: unknown): value is SearchSortBy =>
  (SEARCH_SORT_BY as readonly unknown[]).includes(value)

const sortBy = computed<SearchSortBy>({
  get: () => {
    const value = (query.value as SearchQuery).sort_by
    return isSearchSortBy(value) ? value : DEFAULT_SEARCH_SORT_BY
  },
  set: (value: SearchSortBy) =>
    setSearchQuery('sort_by', value === DEFAULT_SEARCH_SORT_BY ? null : value),
})

const inMyGroups = computed<boolean>({
  get: () => {
    const value = (query.value as SearchQuery).in_my_groups
    return value === true || value === 'true'
  },
  set: (value: boolean) => setSearchQuery('in_my_groups', value ? true : null),
})

const isProjectLifeStatus = (value: unknown): value is (typeof PROJECT_LIFE_STATUSES)[number] =>
  (PROJECT_LIFE_STATUSES as readonly unknown[]).includes(value)

const lifeStatus = computed<LifeStatusChoice>({
  get: () => {
    const value = (query.value as SearchQuery).life_status
    return isProjectLifeStatus(value) ? value : ALL_LIFE_STATUSES
  },
  set: (value: LifeStatusChoice) =>
    setSearchQuery('life_status', value === ALL_LIFE_STATUSES ? null : value),
})

const setSections = (section: AllSearchSections) => {
  selectedSection.value = section !== 'all' ? section : null
  const nextQuery: SearchQuery = {
    ...query.value,
    types: section !== 'all' ? [section] : null,
  }
  // life status only applies to projects: drop it when it can't be seen anymore
  if (section !== 'all' && section !== 'project') nextQuery.life_status = null
  setQuerys(nextQuery)
}

watch(query, () => emit('onQuery', query.value), { deep: true, immediate: true })
watch(search, () => emit('onSearch', search.value), { deep: true, immediate: true })

// analytics: one event once the search settles (not on every keystroke/filter click),
// and none for the initial page state
const trackSearch = debounce(() => {
  analytics.project.search({ search: search.value || null, ...(query.value || {}) })
}, 1500)
watch([search, query], trackSearch, { deep: true })
watch(sortBy, (value, oldValue) => {
  if (value !== oldValue) analytics.project.updateSort(value)
})
onBeforeUnmount(() => trackSearch.flush())
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.search-block {
  margin: 0;
  padding: variables.$space-m 0;
  width: 100%;
  flex-grow: 1;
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
    margin-bottom: 0;
  }
}
</style>
