<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import TextInput from '~/components/base/form/TextInput.vue'
import { haveChatBot } from '~/composables/haveChatBot'
import useUsersStore from '~/stores/useUsers'

const { t } = useNuxtI18n()

const chatBotEnabled = haveChatBot()
const userStore = useUsersStore()

const options = computed(() => [
  {
    id: 0,
    label: t('search.search-title'),
    value: 'search',
  },
  {
    id: 1,
    label: t('search.search-chat'),
    value: 'chat',
  },
])

const router = useRouter()
const search = ref('')
const searchMode = ref<'chat' | 'search'>('search')

const toaster = useToaster()
const submit = () => {
  if (searchMode.value === 'search') {
    router.push({
      name: 'Search',
      query: {
        search: search.value,
      },
    })
  } else {
    toaster.pushInfo(`search ${searchMode.value}: ${search.value}`)
  }
}
</script>

<template>
  <HomeCard>
    <div class="search-card">
      <TextInput
        v-model="search"
        input-type="textarea"
        :placeholder="$t('home.search-placeholder', { given_name: userStore.user.given_name })"
        class="textarea"
      />
      <div class="search-buttons">
        <LpiSelect
          v-if="chatBotEnabled"
          v-model="searchMode"
          :options="options"
          class="search-select"
        />
        <div v-else />
        <LpiButton
          class="search-submit"
          btn-icon="ArrowRight"
          :title="$t('common.search')"
          @click="submit"
        />
      </div>
    </div>
  </HomeCard>
</template>

<style lang="scss" scoped>
.search-card {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 1rem;

  // height: 100%;
  align-content: center;
}

.search-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.textarea textarea) {
  border: 0;

  &:focus {
    outline: none;
  }
}

:deep(.search-select:not(.active)) {
  border: 0;
}

:deep(.search-select .selected-label),
:deep(.search-select .menu-dropdown) {
  color: var(--primary-dark) !important;
}

.search-submit {
  align-self: flex-end;
}
</style>
