<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import TextInput from '~/components/base/form/TextInput.vue'
import useUsersStore from '~/stores/useUsers'

const { t } = useNuxtI18n()

const chatBotStore = useChatBot()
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

const submit = () => {
  if (searchMode.value === 'search') {
    router.push({
      name: 'Search',
      query: {
        search: search.value,
      },
    })
  } else {
    chatBotStore.openWithConversation(search.value)
  }
}

const onEnter = () => {
  // submit only when search is set
  if (search.value) {
    submit()
  }
}

const searchPlaceholder = computed(() => {
  switch (searchMode.value) {
    case 'chat':
      return $t('home.search-chat-placeholder', { given_name: userStore.user.given_name })
    case 'search':
      return $t('home.search-placeholder', { given_name: userStore.user.given_name })
    default:
      return ''
  }
})
</script>

<template>
  <HomeCard>
    <div class="search-card">
      <TextInput
        v-model="search"
        input-type="textarea"
        :placeholder="searchPlaceholder"
        class="textarea"
        @enter="onEnter"
      />
      <div class="search-buttons">
        <LpiSelect
          v-if="chatBotStore.chatBotEnabled"
          v-model="searchMode"
          :options="options"
          class="search-select"
        />
        <div v-else />
        <LpiButton
          class="search-submit"
          btn-icon="ArrowRight"
          label-hover
          :label="$t('search.label')"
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
  height: 100%;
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
