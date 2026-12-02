<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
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
    :title="$t('home.cards.news')"
    :see-more="{ name: 'NewsListPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container list-divider">
        <NewsItem v-for="item in news" :key="item.id" :news="item" class="news" />
      </div>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.news {
  border: 0;
}
</style>
