<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import TextInput from '~/components/base/form/TextInput.vue'

const { t } = useNuxtI18n()

const options = computed(() => [
  {
    id: 0,
    label: t('search.search'),
    value: 'search',
  },
  {
    id: 1,
    label: t('search.chat'),
    value: 'chat',
  },
])

const search = ref('')
const searchMode = ref<'chat' | 'search'>('search')

const toaster = useToaster()
const submit = () => {
  toaster.pushInfo(`search ${searchMode.value}: ${search.value}`)
}
</script>

<template>
  <HomeCard>
    <div class="search-card">
      <TextInput
        v-model="search"
        input-type="textarea"
        :placeholder="$t('common.search-placeholder')"
        class="textarea"
      />
      <div class="search-buttons">
        <LpiSelect v-model="searchMode" :options="options" class="search-select" />
        <LpiButton btn-icon="ArrowRight" :title="$t('common.search')" @click="submit" />
      </div>
    </div>
  </HomeCard>
</template>

<style lang="scss" scoped>
.search-card {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 1rem;
  height: 100%;
  align-content: center;
  padding: 0 1rem;
}

.search-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.textarea textarea) {
  border: 0;
}

:deep(.search-select:not(.active)) {
  border: 0;
}

:deep(.search-select .selected-label),
:deep(.search-select .menu-dropdown) {
  color: var(--primary-dark) !important;
}
</style>
