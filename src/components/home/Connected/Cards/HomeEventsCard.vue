<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import type { QueryFilterEvent } from 'shared-projects-frontend/models'
import EventPreview from '~/components/cards/EventPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { eventSkeleton } from '~/skeletons/event.skeletons'
import { getAllEvents } from '~/api/v2/event.service'
import { nowDate } from '~/functs/date'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()
const now = nowDate()

const query = ref<QueryFilterEvent>({
  ordering: 'start_date',
  from_date: now.toISOString(),
})
const { status, data: events } = getAllEvents(organizationCode, {
  query,
  paginationConfig: {
    limit: props.limit,
  },
  default: () => factoryPagination(eventSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    v-if="events.length"
    :title="$t('home.cards.events')"
    :help="$t('home.cards.events-help')"
    :see-more="{ name: 'CalendarPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container">
        <EventPreview v-for="event in events" :key="event.id" :event="event" class="event" />
      </div>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.event {
  border: 0;
}
</style>
