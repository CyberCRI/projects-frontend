<script setup lang="ts">
import AnnouncementItem from '~/components/project/modules/Announcements/AnnouncementItem.vue'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { announcementSkeleton } from '~/skeletons/announcement.skeletons'
import { getAnnouncements } from '~/api/v2/announcements.service'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { NuxtLink } from '#components'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()

const { status, data: announcements } = getAnnouncements(organizationCode, {
  paginationConfig: {
    limit: props.limit,
  },
  default: () => factoryPagination(announcementSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    :title="$t('home.cards.announcements')"
    :see-more="{ name: 'CalendarPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container list-divider">
        <AnnouncementItem
          :is="NuxtLink"
          v-for="announcement in announcements"
          :key="announcement.id"
          :announcement="announcement"
          :project="announcement.project"
          class="announcement"
        />
      </div>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.announcement {
  border: 0;
}
</style>
