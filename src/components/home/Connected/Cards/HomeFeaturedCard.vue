<script setup lang="ts">
import ContentCropped from '~/components/base/ContentCropped.vue'
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import { DEFAULT_PATATOID } from '~/composables/usePatatoids'
import useOrganizationsStore from '~/stores/useOrganizations'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { newsSkeleton } from '~/skeletons/news.skeletons'
import { getAllNews } from '~/api/v2/news.service'
import { html2Text } from '~/functs/tiptap'
import { NuxtLink } from '#components'

const organizationsStore = useOrganizationsStore()
const organizationCode = useOrganizationCode()

const { status, data: news } = getAllNews(organizationCode, {
  paginationConfig: {
    limit: 1,
  },
  default: () => factoryPagination(newsSkeleton, 1),
})

const oneNews = computed(() => news.value?.[0])

const title = computed(() => {
  if (oneNews.value) {
    return oneNews.value.$t.title
  }
  return organizationsStore.current.$t.dashboard_title
})

const content = computed(() => {
  if (oneNews.value) {
    return html2Text(oneNews.value.$t.content)
  }
  return html2Text(organizationsStore.current.$t.dashboard_subtitle)
})

const image = computed(() => {
  if (oneNews.value) {
    return oneNews.value.header_image
  }
  return organizationsStore.current.banner_image
})

const color = computed(() => {
  if (oneNews.value) {
    return 'primary'
  }
  return organizationsStore.current.background_color
})
</script>

<template>
  <FetchLoader :status="status" ignore-error skeleton>
    <HomeCard :background-color="color" color="transparent">
      <component
        :is="oneNews ? NuxtLink : 'div'"
        :to="
          oneNews
            ? {
                name: 'NewsPage',
                params: {
                  slugOrId: oneNews.id,
                },
              }
            : null
        "
        :title="title"
      >
        <div class="organization-card">
          <CroppedApiImage
            :alt="`${title} image`"
            :picture-data="image"
            picture-size="small"
            class="skeletons-background cropped-image"
            :default-picture="DEFAULT_PATATOID"
          />
          <div class="organizations-info">
            <ContentCropped is="h3" class="skeletons-text text-ellipsis">
              {{ title }}
            </ContentCropped>
            <ContentCropped class="skeletons-text">
              {{ content }}
            </ContentCropped>
          </div>
        </div>
      </component>
    </HomeCard>
  </FetchLoader>
</template>

<style lang="scss" scoped>
.organization-card {
  display: grid;
  grid-template-columns: 130px 1fr;
  column-gap: 1rem;
  height: 140px;
  align-content: center;
  padding: 0 1rem;
}

.organizations-info {
  display: grid;
  grid-template-rows: auto 1fr;
  gap: 0.2rem;
  overflow: hidden;

  .organizations-texts {
    overflow: hidden;
    font-size: 1.3rem;
  }
}

.cropped-image {
  border-radius: 10px;
  height: 130px;
}

.text-content {
  flex: 1;
  min-height: 0;
  margin: 0;
  overflow: hidden;
  overflow-wrap: anywhere;
  white-space: normal;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 999;
}
</style>
