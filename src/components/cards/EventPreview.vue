<template>
  <BaseCard
    :to="{
      name: 'EventPage',
      params: { eventId: event.id },
    }"
    :title="event.$t.title"
    :content="event.$t.content"
    :extra="extra"
  >
    <template #image>
      <time class="date skeletons-background" :datetime="displayDate.toISOString()">
        <template v-if="!isToday">
          <span class="month-day">
            {{
              displayDate.toLocaleDateString(locale, {
                month: 'long',
                day: '2-digit',
              })
            }}
          </span>
          <span class="year">
            {{ displayDate.getFullYear() }}
          </span>
        </template>
        <span v-else>
          {{ $t('common.now') }}
        </span>
        <span>
          <BadgeItem v-if="isRunning" :label="$t('status.running')" colors="salmon" />
        </span>
      </time>
    </template>

    <template #tags>
      <div class="element-info skeletons-background">
        <IconImage class="icon-small" name="Calendar" />
        <DisplayDate :date="[event.start_date, event.end_date]" />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { TranslatedEventModel } from 'shared-projects-frontend/models'
import { dateWithoutHours, sanitizeDate } from '~/functs/date'
import BaseCard from '~/components/cards/BaseCard.vue'

const props = withDefaults(
  defineProps<{
    event: TranslatedEventModel
    extra?: boolean
    reverseDate?: boolean
  }>(),
  { extra: false, project: null, reverseDate: false }
)

const now = useIntervalNow('minute')

const { locale } = useNuxtI18n()

const start_date = computed(() => sanitizeDate(new Date(props.event.start_date)))
const end_date = computed(() =>
  sanitizeDate(new Date(props.event.end_date ?? props.event.start_date))
)

const displayDate = computed(() => (props.reverseDate ? end_date.value : start_date.value))

const isToday = computed(() => {
  const date = dateWithoutHours(now.value)
  return dateWithoutHours(start_date.value) <= date && date <= dateWithoutHours(end_date.value)
})

const isRunning = computed(() => {
  return start_date.value <= now.value && now.value <= end_date.value
})
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

:deep(.card-link) {
  grid-template-columns: 140px 1fr;
}

.date {
  display: flex;
  flex-direction: column;
  background-color: #ebedee;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: black;
  border-radius: variables.$border-radius-m;
  height: fit-content;

  .month-day {
    font-size: larger;
    font-weight: 500;
  }

  .year {
    opacity: 0.7;
  }
}

.element-info {
  display: grid;
  grid-template-columns: auto 1fr;
}
</style>
