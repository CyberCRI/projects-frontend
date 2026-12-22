<script lang="ts" setup>
import { defineTempoaryModel } from '~/composables/defineTempoaryModel'

const props = withDefaults(
  defineProps<{
    pagination?: Pagination
    autoFusion?: boolean
    showSearch?: boolean
  }>(),
  {
    pagination: null,
    autoFusion: true,
    showSearch: true,
    query: null,
  }
)

const parentModel = defineModel<string>({ default: '' })
const { model: search, fusion } = defineTempoaryModel(parentModel, { autoFusion: props.autoFusion })

const deleteSearch = () => fusion('')

const emit = defineEmits<{
  search: []
}>()

const LIMIT_OPTIONS = [
  { value: 10, label: '10' },
  { value: 25, label: '25' },
  { value: 50, label: '50' },
  { value: 100, label: '100' },
]

const onSearch = () => {
  fusion()
  emit('search')
}
</script>

<template>
  <div class="controls-wrapper">
    <div v-if="showSearch" class="search-input-container">
      <SearchInput
        v-model="search"
        :full="true"
        :debounce="300"
        :placeholder="$t('browse.placeholder')"
        class="search-input"
        @enter="onSearch"
        @delete-query="deleteSearch"
      />
      <LpiButton :label="$t('browse.page-title')" :secondary="false" @click="onSearch" />
    </div>

    <slot />

    <div v-if="pagination" class="num-results-label" :title="$t('pagination.visibility-per-page')">
      <LpiSelect
        v-if="pagination && pagination.count.value > 10"
        :model-value="pagination.limit.value"
        class="small pagination-select"
        :options="LIMIT_OPTIONS"
        @update:model-value="(l) => pagination.setLimit(l)"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.controls-wrapper {
  display: grid;
  align-items: center;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  margin: 1rem 0;
}

.search-input-container {
  display: flex;
  align-items: center;
  flex-basis: 40rem;
  gap: variables.$space-l;
  max-width: 600px;

  @media screen and (max-width: variables.$max-tablet) {
    flex-basis: 100%;
    flex-grow: 1;
  }
}

.pagination-select {
  border: none;
  border-radius: 20px;
  background-color: var(--primary-dark);

  :deep() {
    .options-wrapper {
      left: 0;
      right: 0;
    }

    svg {
      fill: var(--white);
    }

    .selected-label {
      margin-right: 1.5rem;
      width: auto !important;
      color: var(--white);
    }

    .option-list {
      border: none;
      background-color: var(--primary-dark);
      padding: 0.1rem !important;

      .menu-dropdown {
        // padding: 0 !important;
        color: var(--white);

        &:hover {
          background-color: var(--primary-darker);
        }
      }
    }
  }
}
</style>
