<template>
  <AdminBlock :block-title="blockTitle">
    <template #actions />
    <template #default>
      <FetchLoader :status="status" only-error skeleton>
        <div class="list-divider list-container">
          <EventItem
            v-for="event in events"
            :key="event.id"
            :event="event"
            editable
            hide-see-more-button
            @location="onLocation"
            @edit="onEdit"
            @delete="onDelete"
          />
        </div>
        <EmptyLabel v-if="events.length === 0" />
        <PaginationButtonsV2 :pagination="pagination" />
        <LocationDrawer
          :is-opened="stateModals.location"
          :locations="selectedEvent?.location ? [selectedEvent.location] : []"
          @close="onCancel"
        />

        <EditEventDrawer
          :is-opened="stateModals.edit"
          :event="selectedEvent"
          @close="onCancel"
          @edited="() => refresh()"
        />

        <ConfirmModal
          v-if="stateModals.delete"
          :title="$t('event.delete.title')"
          :asyncing="asyncingDelete"
          @cancel="onCancel"
          @confirm="onDeleteEvent"
        >
          <EventItem is="div" :event="selectedEvent" />
        </ConfirmModal>
      </FetchLoader>
    </template>

    <template #footer>
      <LpiButton btn-icon="Plus" :label="$t('common.add')" @click="addEvent" />
      <LinkButton
        btn-icon="ArrowRight"
        :label="$t('common.see-all')"
        :to="{ name: 'CalendarPage' }"
      />
    </template>
  </AdminBlock>
</template>

<script setup lang="ts">
import PaginationButtonsV2 from '@/components/base/navigation/PaginationButtonsV2.vue'
import EditEventDrawer from '@/components/event/EditEventDrawer/EditEventDrawer.vue'
import AdminBlock from '@/components/admin/GeneralAdminBlocks/AdminBlock.vue'
import ConfirmModal from '@/components/base/modal/ConfirmModal.vue'
import EventItem from '@/components/event/EventList/EventItem.vue'
import LinkButton from '@/components/base/button/LinkButton.vue'
import LocationDrawer from '@/components/map/LocationDrawer.vue'
import LpiButton from '@/components/base/button/LpiButton.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '@/components/base/FetchLoader.vue'
import { deleteEvent } from 'shared-projects-frontend/apis'
import { eventSkeleton } from '~/skeletons/event.skeletons'
import { getAllEvents } from '@/api/v2/event.service'
import useToasterStore from '@/stores/useToaster'
import { defaultEventForm } from '@/form/event'
import analytics from '~/analytics'

const toaster = useToasterStore()
const organizationCode = useOrganizationCode()

const { t } = useNuxtI18n()

const selectedEvent = ref(null)
const asyncingDelete = ref(false)
const { stateModals, closeModals, openModals } = useModals({
  location: false,
  edit: false,
  delete: false,
})

const LIMIT = 3
const {
  status,
  data: events,
  pagination,
  refresh,
  isLoading,
} = getAllEvents(organizationCode, {
  query: {
    ordering: '-updated_at',
  },
  paginationConfig: {
    limit: LIMIT,
  },
  default: () => factoryPagination(eventSkeleton, LIMIT),
})

const blockTitle = computed(() => {
  const extra = isLoading.value ? '' : ` (${pagination.count.value})`
  return t('admin.portal.events') + extra
})

const addEvent = () => {
  selectedEvent.value = defaultEventForm()
  openModals('edit')
}
const onDelete = (event) => {
  selectedEvent.value = event
  openModals('delete')
}
const onEdit = (event) => {
  selectedEvent.value = event
  openModals('edit')
}
const onLocation = (event) => {
  selectedEvent.value = event
  openModals('location')
}

const onDeleteEvent = async () => {
  asyncingDelete.value = true
  try {
    await deleteEvent(organizationCode, selectedEvent.value.id)
    analytics.event.delete(selectedEvent.value)
    toaster.pushSuccess(t('event.delete.success'))

    refresh()
  } catch (err) {
    toaster.pushError(`${t('event.delete.error')} (${err})`)
    console.error(err)
  } finally {
    asyncingDelete.value = false
    onCancel()
  }
}

const onCancel = () => {
  selectedEvent.value = null
  closeModals('edit', 'delete', 'location')
}
</script>
