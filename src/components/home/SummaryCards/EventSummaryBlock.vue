<template>
  <BaseListSummaryBlock :title="$t(`home.short-title.events`)" :items="events" :inlined="inlined">
    <template #default>
      <EventItem
        v-for="event in events"
        :key="event.id"
        :event="event"
        class="events-summary-item"
        hide-see-more-button
        content-text
        @location="onLocation"
        @edit="onEdit"
        @delete="onDelete"
      />

      <LocationDrawer
        :is-opened="stateModals.location"
        :locations="selectedEvent?.location ? [selectedEvent.location] : []"
        @close="onCancel"
      />

      <EditEventDrawer
        :is-opened="stateModals.edit"
        :event="selectedEvent"
        @close="onCancel"
        @edited="$emit('reload')"
      />

      <ConfirmModal
        v-if="stateModals.delete"
        :title="$t('event.delete.title')"
        :asyncing="isDeletingEvent"
        @cancel="onCancel"
        @confirm="onDeleteEvent"
      >
        <EventItem is="div" :event="selectedEvent" location-preview />
      </ConfirmModal>
    </template>

    <template #action>
      <SummaryAction
        :to="{ name: 'CalendarPage' }"
        action-icon="ArrowRight"
        :action-label="$t('feed.see-all')"
      />
    </template>
  </BaseListSummaryBlock>
</template>

<script setup lang="ts">
import type { TranslatedEventModel } from 'shared-projects-frontend/models'

import { deleteEvent } from 'shared-projects-frontend/apis'
import analytics from '~/analytics'

import BaseListSummaryBlock from '~/components/home/SummaryCards/BaseListSummaryBlock.vue'
import EditEventDrawer from '~/components/event/EditEventDrawer/EditEventDrawer.vue'
import SummaryAction from '~/components/home/SummaryCards/SummaryAction.vue'
import ConfirmModal from '~/components/base/modal/ConfirmModal.vue'
import EventItem from '~/components/event/EventList/EventItem.vue'

import useToasterStore from '~/stores/useToaster'

import useOrganizationCode from '~/composables/useOrganizationCode'

withDefaults(
  defineProps<{
    events?: TranslatedEventModel[]
    inlined?: boolean
  }>(),
  {
    events: () => [],
    inlined: false,
  }
)

const emit = defineEmits<{
  reload: []
}>()

const { stateModals, closeModals, openModals } = useModals({
  location: false,
  edit: false,
  delete: false,
})

const selectedEvent = ref()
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

const toaster = useToasterStore()
const organizationCode = useOrganizationCode()
const { t } = useNuxtI18n()
const isDeletingEvent = ref(false)

const onDeleteEvent = async () => {
  isDeletingEvent.value = true
  try {
    await deleteEvent(organizationCode, selectedEvent.value.id)
    analytics.event.delete(selectedEvent.value)
    toaster.pushSuccess(t('event.delete.success'))

    emit('reload')
  } catch (err) {
    toaster.pushError(`${t('event.delete.error')} (${err})`)
    console.error(err)
  } finally {
    isDeletingEvent.value = false
    onCancel()
  }
}

const onCancel = () => {
  selectedEvent.value = null
  closeModals('edit', 'delete', 'location')
}
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.event {
  padding: 0;
  flex-grow: 1;
}
</style>

<style lang="scss">
.events-summary-item {
  grid-template-columns: unset !important;
  grid-template-rows: auto !important;
  gap: 0;

  .date {
    display: none !important;
  }
}
</style>
