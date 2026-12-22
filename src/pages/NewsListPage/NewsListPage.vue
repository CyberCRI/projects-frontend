<template>
  <div class="news-list-page page-section-medium page-top">
    <h1 class="page-title">
      {{ $t('news.list.title') }}
    </h1>

    <div class="create-news-button-ctn">
      <LpiButton
        v-if="canCreateNews"
        primary
        :label="$t('news.list.create')"
        data-test="create-news-button"
        btn-icon="Plus"
        class="create-news-button"
        :to="{
          name: 'CreateNewsPage',
        }"
      />
    </div>
    <FetchLoader :status="status" only-error skeleton>
      <div class="list-container">
        <NewsItem
          v-for="news in allNews"
          :key="news.title"
          :news="news"
          editable
          @edit="onEdit"
          @delete="onDelete"
        />
      </div>
      <EmptyLabel v-if="allNews.length === 0" :label="$t('news.empty')" />
      <PaginationButtonsV2 :pagination="pagination" />
    </FetchLoader>

    <EditNewsDrawer
      :is-opened="stateModals.edit"
      :news="selectedNews"
      @news-edited="() => refresh()"
      @close="onCancel"
    />

    <ConfirmModal
      v-if="stateModals.delete"
      :title="$t('news.delete.title')"
      :asyncing="asyncingDelete"
      @cancel="closeModals('delete')"
      @confirm="onConfirmDelete"
    >
      <NewsItem is="div" :news="selectedNews" />
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import type { QueryFilterNews } from 'shared-projects-frontend/models'

import { deleteNews } from 'shared-projects-frontend/apis'
import { getAllNews } from '~/api/v2/news.service'
import analytics from '~/analytics'

import PaginationButtonsV2 from '~/components/base/navigation/PaginationButtonsV2.vue'
import EditNewsDrawer from '~/components/news/EditNewsDrawer/EditNewsDrawer.vue'
import ConfirmModal from '~/components/base/modal/ConfirmModal.vue'
import FetchLoader from '~/components/base/FetchLoader.vue'
import NewsItem from '~/components/news/NewsItem.vue'

import useToasterStore from '~/stores/useToaster'

import { usePermissionNews } from '~/composables/usePermissions/useNewsPermissions'
import { factoryPagination } from '~/skeletons/base.skeletons'
import { newsSkeleton } from '~/skeletons/news.skeletons'

const organizationCode = useOrganizationCode()
const asyncingDelete = ref(false)
const toaster = useToasterStore()
const { t } = useNuxtI18n()

const selectedNews = ref()

const { query } = useQuery<QueryFilterNews>({
  ordering: '-publication_date',
})
const LIMIT = 10
const {
  status,
  data: allNews,
  pagination,
  refresh,
} = getAllNews(organizationCode, {
  query,
  paginationConfig: {
    limit: LIMIT,
  },
  default: () => factoryPagination(newsSkeleton, LIMIT),
})

const { canCreateNews } = usePermissionNews(null)

const { stateModals, openModals, closeModals } = useModals({
  edit: false,
  delete: false,
})

const onEdit = (news) => {
  selectedNews.value = news
  openModals('edit')
}

const onDelete = (news) => {
  selectedNews.value = news
  openModals('delete')
}

const onConfirmDelete = async () => {
  asyncingDelete.value = true
  try {
    await deleteNews(organizationCode, selectedNews.value.id)
    analytics.news.delete(selectedNews.value)
    toaster.pushSuccess(t('news.delete.success'))
    refresh()
  } catch (err) {
    toaster.pushError(`${t('news.delete.error')} (${err})`)
    console.error(err)
  } finally {
    asyncingDelete.value = false
    onCancel()
  }
}

const onCancel = () => {
  selectedNews.value = null
  closeModals('delete', 'edit')
}

useLpiHead2({
  title: computed(() => t('news.list.title')),
})
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.page-title {
  margin-bottom: variables.$space-2xl;
}

.create-news-button-ctn {
  margin: 2rem 0;
  display: flex;
}

.create-news-button {
  margin-left: auto;
}

.news-list-page {
  margin-bottom: 1rem;
}
</style>
