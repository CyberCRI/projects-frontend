<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
import NewPreview from '~/components/cards/NewPreview.vue'
import { newsSkeleton } from '~/skeletons/news.skeletons'
import { getAllNews } from '~/api/v2/news.service'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()

const { status, data: news } = getAllNews(organizationCode, {
  paginationConfig: {
    limit: props.limit,
  },
  default: () => factoryPagination(newsSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    v-if="news.length"
    :title="$t('home.cards.news')"
    :help="$t('home.cards.news-help')"
    :see-more="{ name: 'NewsListPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container">
        <NewPreview v-for="item in news" :key="item.id" :news="item" class="news" />
      </div>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.news {
  border: 0;
  width: 100%;

  :deep(.card-container) {
    width: 100%;
  }
}
</style>
