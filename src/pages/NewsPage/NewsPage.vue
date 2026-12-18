<template>
  <FetchLoader :status="status" only-error :error="error" error404 skeleton>
    <div class="news-container page-section-narrow">
      <div class="news-list-page page-section-medium">
        <div class="news-header">
          <div class="news-img-ctn">
            <CroppedApiImage
              :alt="`${news.title} image`"
              class="picture skeletons-background"
              :ratio="4 / 3"
              :picture-data="news.header_image"
              picture-size="medium"
              :default-picture="DEFAULT_NEWS_PATATOID"
            />
          </div>
          <div class="header-texts">
            <BreadCrumbs :breadcrumbs="breadcrumbs" class="skeletons-background" />
            <h1 class="page-title skeletons-text">
              {{ news.$t.title }}
            </h1>
            <p class="skeletons-text">
              {{ publicationDate }}
            </p>
          </div>
          <div v-if="canEditNews || canDeleteNews" class="news-actions">
            <ContextActionButton
              v-if="canEditNews"
              action-icon="Pen"
              class="edit-btn small"
              @click="openModals('edit')"
            />
            <ContextActionButton
              v-if="canDeleteNews"
              action-icon="Close"
              class="remove-btn small"
              @click="openModals('delete')"
            />
          </div>
        </div>
      </div>

      <TipTapOutput class="description-content skeletons-text" :content="news.$t.content" />

      <GeneralMap
        v-if="news.location"
        class="map skeletons-background"
        :locations="[news.location]"
      />
    </div>

    <EditNewsDrawer
      :is-opened="stateModals.edit"
      :news="news"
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
      <NewsItem :news="news" />
    </ConfirmModal>
  </FetchLoader>
</template>

<script setup lang="ts">
import { usePermissionNews } from '~/composables/usePermissions/useNewsPermissions'
import EditNewsDrawer from '@/components/news/EditNewsDrawer/EditNewsDrawer.vue'
import TipTapOutput from '@/components/base/form/TextEditor/TipTapOutput.vue'
import CroppedApiImage from '@/components/base/media/CroppedApiImage.vue'
import type { DEFAULT_NEWS_PATATOID } from '@/composables/usePatatoids'
import BreadCrumbs from '@/components/base/navigation/BreadCrumbs.vue'
import ConfirmModal from '@/components/base/modal/ConfirmModal.vue'
import type { NewsModel } from 'shared-projects-frontend/models'
import { deleteNews } from 'shared-projects-frontend/apis'
import { newsSkeleton } from '@/skeletons/news.skeletons'
import NewsItem from '@/components/news/NewsItem.vue'
import useToasterStore from '@/stores/useToaster'
import { getNews } from '@/api/v2/news.service'
import { html2Text } from '~/functs/tiptap'
import analytics from '~/analytics'

const props = defineProps<{
  slugOrId: string | number
}>()

const toaster = useToasterStore()
const router = useRouter()

const { locale, t } = useNuxtI18n()

const organizationCode = useOrganizationCode()
const newsId = computed<NewsModel['id']>(() => parseInt(props.slugOrId.toString(), 10))
const {
  status,
  data: news,
  error,
  refresh,
} = getNews(organizationCode, newsId, {
  default: () => newsSkeleton(),
})
const { canEditNews, canDeleteNews } = usePermissionNews(computed(() => news.value.id))

const asyncingDelete = ref(false)
const breadcrumbs = computed(() => [
  {
    name: t('home.news'),
    route: { name: 'NewsListPage' },
  },
])

const publicationDate = computed(() =>
  new Date(news.value.publication_date).toLocaleDateString(locale.value, {
    dateStyle: 'full',
  })
)

const { stateModals, openModals, closeModals } = useModals({
  edit: false,
  delete: false,
})

const onConfirmDelete = () => {
  asyncingDelete.value = true
  return deleteNews(organizationCode, news.value.id)
    .then(() => {
      analytics.news.delete(news.value)
      toaster.pushSuccess(t('news.delete.success'))
      router.push({
        name: 'NewsListPage',
      })
    })
    .catch((err) => {
      toaster.pushError(t('news.delete.error'))
      console.error(err)
    })
    .finally(() => {
      asyncingDelete.value = false
      onCancel()
    })
}

const onCancel = () => closeModals('delete', 'edit')

useLpiHead2({
  title: computed(() => news.value?.$t.title),
  description: computed(() => html2Text(news.value?.$t.content)),
})
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.news-container {
  margin-bottom: 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  flex-direction: column;
}

.map {
  width: 100%;
}

.news-header {
  --news-dimension: 16rem;
  --picture-ratio: calc(4 / 3);

  margin-top: 70px;
  margin-bottom: 3rem;
  display: flex;
  gap: 2rem;
  height: var(--news-dimension);
  overflow: hidden;
  border-radius: 1rem;
}

.news-actions {
  display: flex;
  gap: variables.$space-s;
  height: min-content;
}

.news-img-ctn {
  display: flex;
  flex-basis: calc(var(--picture-ratio, 1) * var(--news-dimension));
  height: var(--news-dimension);
  flex-shrink: 0;
}

.picture {
  border-radius: variables.$border-radius-m;
}

.page-title {
  font-size: variables.$font-size-3xl;
  text-align: left;
}
</style>
