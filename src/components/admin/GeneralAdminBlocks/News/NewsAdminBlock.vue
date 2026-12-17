<template>
  <AdminBlock :block-title="blockTitle">
    <template #default>
      <FetchLoader :status="status" only-error skeleton>
        <div class="list-divider list-container">
          <NewsItem
            v-for="news in allNews"
            :key="news.id"
            :news="news"
            editable
            @edit="onEdit"
            @delete="onDelete"
          />
        </div>
        <EmptyLabel v-if="allNews.length === 0" />
      </FetchLoader>
    </template>

    <template #footer>
      <LpiButton btn-icon="Plus" :label="$t('common.add')" @click="addNews" />
      <LinkButton
        btn-icon="ArrowRight"
        :label="$t('common.see-all')"
        :to="{ name: 'NewsListPage' }"
      />
    </template>
  </AdminBlock>

  <EditNewsDrawer
    :is-opened="stateModals.edit"
    :news="selectedNews"
    @close="onCancel"
    @news-edited="() => refresh()"
  />

  <ConfirmModal
    v-if="stateModals.delete"
    :title="$t('news.delete.title')"
    :asyncing="isDeletingNews"
    @cancel="onCancel"
    @confirm="onDeleteNews"
  >
    <NewsItem is="div" :news="selectedNews" />
  </ConfirmModal>
</template>

<script setup lang="ts">
import EditNewsDrawer from '@/components/news/EditNewsDrawer/EditNewsDrawer.vue'
import AdminBlock from '@/components/admin/GeneralAdminBlocks/AdminBlock.vue'
import type { QueryFilterNews } from 'shared-projects-frontend/models'
import type LinkButton from '@/components/base/button/LinkButton.vue'
import ConfirmModal from '@/components/base/modal/ConfirmModal.vue'
import LpiButton from '@/components/base/button/LpiButton.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '@/components/base/FetchLoader.vue'
import { deleteNews } from 'shared-projects-frontend/apis'
import { newsSkeleton } from '~/skeletons/news.skeletons'
import NewsItem from '@/components/news/NewsItem.vue'
import { useModals } from '@/composables/useModal'
import { getAllNews } from '@/api/v2/news.service'
import useToasterStore from '@/stores/useToaster'
import { defaultNewsForm } from '@/form/news'
import { nowDate } from '@/functs/date'
import analytics from '~/analytics'

const toaster = useToasterStore()
const organizationCode = useOrganizationCode()

const { t } = useNuxtI18n()

const { stateModals, openModals, closeModals } = useModals({
  edit: false,
  delete: false,
})
const isDeletingNews = ref(false)
const selectedNews = ref()

const { query } = useQuery<QueryFilterNews>({
  ordering: '-updated_at',
  from_date: nowDate().toISOString(),
})

const LIMIT = 3
const {
  status,
  data: allNews,
  pagination,
  refresh,
  isLoading,
} = getAllNews(organizationCode, {
  query,
  paginationConfig: {
    limit: LIMIT,
  },
  default: () => factoryPagination(newsSkeleton, LIMIT),
})

const blockTitle = computed(() => {
  const extra = isLoading.value ? '' : ` (${pagination.count.value})`
  return t('admin.portal.news') + extra
})

const addNews = () => {
  selectedNews.value = defaultNewsForm()
  openModals('edit')
}

const onEdit = (news) => {
  selectedNews.value = news
  openModals('edit')
}
const onDelete = (news) => {
  selectedNews.value = news
  openModals('delete')
}

const onDeleteNews = async () => {
  isDeletingNews.value = true
  try {
    await deleteNews(organizationCode, selectedNews.value.id)
    analytics.news.delete(selectedNews.value)
    toaster.pushSuccess(t('news.delete.success'))

    refresh()
  } catch (err) {
    toaster.pushError(`${t('news.delete.error')} (${err})`)
    console.error(err)
  } finally {
    isDeletingNews.value = false
    onCancel()
  }
}

const onCancel = () => {
  selectedNews.value = null
  closeModals('delete', 'edit')
}
</script>
