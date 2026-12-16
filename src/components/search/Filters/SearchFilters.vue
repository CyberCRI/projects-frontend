<script setup lang="ts">
import {
  ALL_LIFE_STATUSES,
  DEFAULT_SEARCH_SORT_BY,
  type LifeStatusChoice,
  PROJECT_LIFE_STATUSES,
  SEARCH_SORT_BY,
  SEARCH_SORT_BY_LABELS,
  type SearchSortBy,
} from '~/composables/useSearch'
import useContextualFilters, {
  ALL_FILTERS_MODE,
  ALL_SECTION_KEY,
} from '~/components/search/Filters/useContextualFilters'
import type { AllSearchSections } from '~/components/search/Filters/useSectionFilters'
import { PROJECT_SECTION_KEY } from '~/components/search/Filters/useSectionFilters'
import { getProjectCategory, getAllTagsById } from 'shared-projects-frontend/apis'
import type FiltersDrawer from '~/components/search/Filters/FiltersDrawer.vue'
import type { QueryFilterSearch } from 'shared-projects-frontend/models'
import FilterButton from '~/components/search/Filters/FilterButton.vue'
import LpiCheckbox from '~/components/base/form/LpiCheckbox.vue'
import LpiSelect from '~/components/base/form/LpiSelect.vue'
import useUsersStore from '~/stores/useUsers'
type QUERY_FILTERS_SEARCH = 'categories' | 'languages' | 'sdgs' | 'tags' | 'skills'

function defaultFilters() {
  return {
    categories: [],
    languages: [],
    sdgs: [],
    tags: [],
    skills: [],
  }
}

const emit = defineEmits(['update:selectedFilters'])

const props = withDefaults(
  defineProps<{
    // here filters are array of id (whereas in slectedFiletrs they are array of object)
    query?: QueryFilterSearch
    showSectionFilter?: boolean
    // filters we dont want to show/edit but are still active (i.e. categories in category page)
    filterBlackList?: string[]
  }>(),
  {
    query: null,
    showSectionFilter: false,
    filterBlackList: () => [],
  }
)

const selectedSection = defineModel<AllSearchSections>('selectedSection', {
  default: ALL_SECTION_KEY,
})

// sort mode of the results (`sort_by`)
const sortBy = defineModel<SearchSortBy>('sortBy', { default: DEFAULT_SEARCH_SORT_BY })
// only results related to the user's groups (`in_my_groups`), logged-in users only
const inMyGroups = defineModel<boolean>('inMyGroups', { default: false })

// project life status filter (`life_status`), projects only
const lifeStatus = defineModel<LifeStatusChoice>('lifeStatus', { default: ALL_LIFE_STATUSES })

const { t } = useNuxtI18n()
const usersStore = useUsersStore()

const sortOptions = computed(() =>
  SEARCH_SORT_BY.map((value) => ({
    value,
    label: t(SEARCH_SORT_BY_LABELS[value]),
    dataTest: `search-sort-by-${value}`,
  }))
)

const lifeStatusOptions = computed(() => [
  {
    value: ALL_LIFE_STATUSES,
    label: t('search.life-status.all'),
    dataTest: `search-life-status-${ALL_LIFE_STATUSES}`,
  },
  ...PROJECT_LIFE_STATUSES.map((value) => ({
    value,
    // same labels as the project header status
    label: t(`status.${value}`),
    dataTest: `search-life-status-${value}`,
  })),
])

// only for projects: in the "all" and "projects" sections
const showLifeStatus = computed(
  () =>
    [ALL_SECTION_KEY, PROJECT_SECTION_KEY].includes(selectedSection.value) &&
    !props.filterBlackList.includes('life_status')
)

const selectedFilters = ref(defaultFilters())

const { contextualFilters, filterButtons } = useContextualFilters({
  selectedSection,
  selectedFilters,
  filterBlackList: toRef(props, 'filterBlackList'),
  openDrawer,
  clearSelectedFilters,
  showSectionFilter: toRef(props, 'showSectionFilter'),
})

const isRightDrawerOpened = ref(false)
const currentDrawer = ref('')

function openDrawer(drawer) {
  currentDrawer.value = drawer
  isRightDrawerOpened.value = true
}

function updateFiltersFromDrawer(event) {
  selectedFilters.value = { ...event }

  // fix selectedTags
  const v = selectedFilters.value
  v.tags = v.tags.map((tag) => tag.id)
  v.skills = v.skills.map((skill) => skill.id)
  v.categories = v.categories.map((cat) => cat.id)

  emit('update:selectedFilters', v)
}

function confirm($event) {
  currentDrawer.value = null
  updateFiltersFromDrawer($event)
}

function clearSelectedFilters(key?: QUERY_FILTERS_SEARCH | typeof ALL_FILTERS_MODE) {
  const newValue = defaultFilters()
  if (!key || key === ALL_FILTERS_MODE) {
    selectedFilters.value = newValue
    inMyGroups.value = false
    lifeStatus.value = ALL_LIFE_STATUSES
  } else selectedFilters.value[key] = newValue[key]
  emit('update:selectedFilters', selectedFilters.value)
}

defineExpose({ clearSelectedFilters })

const cache = reactive({
  categories: {},
  tags: {},
  skills: {},
})

async function hydrateFilters() {
  const rawFilters = props.query || {}
  const filters = defaultFilters()
  const organizationCode = useOrganizationCode()

  filters.categories = await Promise.all(
    (rawFilters.categories || []).map(async (catId) => {
      if (!cache.categories[catId]) return await getProjectCategory(organizationCode, catId)
      else return cache.categories[catId]
    })
  )

  const newTagsId = (rawFilters.tags || []).filter((tagId) => !cache.tags[tagId])
  const cachedTags = (rawFilters.tags || [])
    .filter((tagId) => cache.tags[tagId])
    .map((tagId) => cache.tags[tagId])
  const newTags = newTagsId.length ? (await getAllTagsById(newTagsId)).results : []
  filters.tags = [...cachedTags, ...newTags]

  // filter and remove duplicate sdg value and convert it to number
  filters.sdgs = [
    ...new Set((rawFilters.sdgs || []).map((val) => parseInt(val.toString(), 10)).filter((v) => v)),
  ]

  filters.languages = rawFilters.languages || []

  const newSkillsId = (rawFilters.skills || []).filter((skillId) => !cache.skills[skillId])
  const cachedSkills = (rawFilters.skills || [])
    .filter((skillId) => cache.skills[skillId])
    .map((skillId) => cache.skills[skillId])

  const newSkills = newSkillsId.length ? (await getAllTagsById(newSkillsId)).results : []
  filters.skills = [...cachedSkills, ...newSkills]

  // memoize
  filters.categories?.forEach((cat) => {
    cache.categories[cat.id] = cat
  })
  filters.tags?.forEach((tag) => {
    cache.tags[tag.id] = tag
  })
  filters.skills?.forEach((skill) => {
    cache.skills[skill.id] = skill
  })

  selectedFilters.value = filters
}

onMounted(hydrateFilters)
watch(() => props.query, hydrateFilters)
</script>

<template>
  <div class="search-filters">
    <div class="add-filter">
      <FilterButton
        v-for="(filterButton, key) in filterButtons"
        :key="key"
        :label="filterButton.label"
        :is-unused="filterButton.isUnused"
        :is-selected="filterButton.isSelected"
        :is-hidden="!filterButton.condition"
        :names="filterButton.names"
        :data-test="filterButton.dataTest"
        @main-action="filterButton.action(key)"
        @clear-action="filterButton.clear(key)"
      />
      <FiltersDrawer
        class="filters-drawer"
        :is-opened="!!currentDrawer"
        :filters="contextualFilters"
        :mode="currentDrawer"
        :preselection="selectedFilters"
        @close="currentDrawer = null"
        @confirm="confirm"
      />
    </div>

    <!-- life status, sort and "in my groups": own row below the filters -->
    <div class="search-options">
      <div v-if="showLifeStatus" class="select-filter">
        <span>{{ $t('search.life-status.label') }}</span>
        <LpiSelect
          v-model="lifeStatus"
          class="flat"
          :options="lifeStatusOptions"
          :placeholder="$t('search.life-status.label')"
          data-test="search-life-status"
        />
      </div>
      <div class="select-filter">
        <span>{{ $t('search.sort.label') }}</span>
        <LpiSelect
          v-model="sortBy"
          class="flat"
          :options="sortOptions"
          :placeholder="$t('search.sort.label')"
          data-test="search-sort-by"
        />
      </div>
      <LpiCheckbox
        v-if="usersStore.isConnected"
        v-model="inMyGroups"
        class="in-my-groups"
        :label="$t('search.in-my-groups')"
        data-test="search-in-my-groups"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.add-filter {
  margin-top: variables.$space-l;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: variables.$space-m;
}

.search-options {
  margin-top: variables.$space-m;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: variables.$space-l;
}

.select-filter {
  display: flex;
  align-items: center;
  gap: variables.$space-s;
  font-size: variables.$font-size-m;
  color: var(--primary-dark);
}

.filters-drawer {
  position: absolute; // this prevent layout shift when opening drawer
}

.in-my-groups {
  line-height: 1.3;
}
</style>
