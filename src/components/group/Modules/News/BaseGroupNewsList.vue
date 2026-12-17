<template>
  <FetchLoader :status="status" only-error skeleton>
    <BaseModuleHeader
      v-if="!preview"
      :pagination="pagination"
      :editable="editable"
      @add="onCreate"
    />
    <div class="list-container">
      <NewsItem
        v-for="news in data"
        :key="news.title"
        :news="news"
        :editable="editable"
        @edit="onEditNews"
        @delete="onDeleteNews"
      />
      <NothingHere v-if="data.length === 0" />
      <PaginationButtonsV2 v-if="!preview" :pagination="pagination" />
    </div>
  </FetchLoader>
  <!-- drawer/modal -->

  <EditNewsDrawer
    :is-opened="stateModals.edit"
    :news="selectedNews"
    :selected-group="false"
    @close="onCancel"
    @news-edited="onAfterEdit"
  />

  <ConfirmModal
    v-if="stateModals.delete"
    :title="$t('news.delete.message')"
    :asyncing="asyncing"
    @confirm="onConfirmDeleteNews"
    @cancel="onCancel"
  >
    <NewsItem v-if="selectedNews" :news="selectedNews" />
  </ConfirmModal>
</template>

<script setup lang="ts">
import type {
  QueryFilterNews,
  TranslatedNews,
  TranslatedPeopleGroupModel,
} from 'shared-projects-frontend/models'

import { deleteNews } from 'shared-projects-frontend/apis'
import { getGroupNews } from '~/api/v2/group.service'
import analytics from '~/analytics'

import EditNewsDrawer from '~/components/news/EditNewsDrawer/EditNewsDrawer.vue'
import FetchLoader from '~/components/base/FetchLoader.vue'
import NewsItem from '~/components/news/NewsItem.vue'

import useToasterStore from '~/stores/useToaster'

import { factoryPagination, maxSkeleton } from '~/skeletons/base.skeletons'
import BaseModuleHeader from '~/components/modules/BaseModuleHeader.vue'
import { refreshGroupData } from '~/composables/groups/refreshGroup'
import NothingHere from '~/components/base/NothingHere.vue'
import { newsSkeleton } from '~/skeletons/news.skeletons'

const props = withDefaults(
  defineProps<{
    group: TranslatedPeopleGroupModel
    limit?: number
    editable?: boolean
    preview?: boolean
  }>(),
  {
    limit: null,
    editable: false,
    preview: false,
  }
)

const { t } = useNuxtI18n()

const selectedNews = ref<any>()
const { stateModals, openModals, closeModals } = useModals({
  delete: false,
  edit: false,
})
const toaster = useToasterStore()
const organizationCode = useOrganizationCode()
const groupId = computed(() => props.group?.id)
const asyncing = ref(false)

const { query } = useQuery<QueryFilterNews>({})

const limitSkeletons = computed(() => maxSkeleton(props.group?.modules?.news, props.limit))

const { status, data, pagination, refresh } = getGroupNews(organizationCode, groupId, {
  query,
  paginationConfig: {
    limit: props.limit,
  },
  default: () => factoryPagination(newsSkeleton, limitSkeletons.value),
})

const onCancel = () => {
  selectedNews.value = null
  asyncing.value = false
  closeModals('edit', 'delete')
}

const onAfterEdit = () => {
  refreshGroupData(props.group)
  refresh()
  onCancel()
}

const onEditNews = (news: TranslatedNews) => {
  selectedNews.value = news
  openModals('edit')
}
const onCreate = () => {
  selectedNews.value = {
    people_groups: [props.group.id],
  }
  openModals('edit')
}

const onDeleteNews = (news: TranslatedNews) => {
  selectedNews.value = news
  openModals('delete')
}
const onConfirmDeleteNews = () => {
  asyncing.value = true
  deleteNews(organizationCode, selectedNews.value.id)
    .then(() => {
      analytics.news.delete(selectedNews.value, props.group)
      toaster.pushSuccess(t('news.delete.success'))
      onAfterEdit()
    })
    .catch(() => toaster.pushError(t('news.delete.error')))
    .finally(() => onCancel())
}
</script>
<style lang="scss" scoped>
.news-item ~ .news-item {
  margin-top: 1rem;
}
</style>
