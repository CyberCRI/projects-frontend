<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import AnnouncementPreview from '~/components/cards/AnnouncementPreview.vue'
import { announcementSkeleton } from '~/skeletons/announcement.skeletons'
import { getAnnouncements } from '~/api/v2/announcements.service'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { fullYearDateFormat, nowDate } from '~/functs/date'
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
  query: {
    organizations: [organizationCode],
    ordering: '-updated_at',
    from_date: fullYearDateFormat(nowDate()),
  },
  default: () => factoryPagination(announcementSkeleton, props.limit),
})
</script>

<template>
  <FetchLoader :status="status" skeleton only-error>
    <HomeCardPreview
      v-if="announcements.length"
      :title="$t('home.cards.announcements')"
      :help="$t('home.cards.announcements-help')"
      :see-more="{ name: 'AnnouncementsPage' }"
    >
      <div class="list-container">
        <AnnouncementPreview
          :is="NuxtLink"
          v-for="announcement in announcements"
          :key="announcement.id"
          :announcement="announcement"
          :project="announcement.project"
          class="announcement"
        />
      </div>
    </HomeCardPreview>
  </FetchLoader>
</template>

<style lang="scss" scoped>
.announcement {
  border: 0;
}
</style>
