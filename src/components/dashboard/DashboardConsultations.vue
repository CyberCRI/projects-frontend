<script setup lang="ts">
// Consultations des fiches par les membres connectés, mois par mois.
import { fmt, pct, pick, est, monthIndexes, type ViewState } from './dashboardUtils'
import type { DashboardData } from '~/server/utils/dashboard/types'
import ChartMonthly from './ChartMonthly.vue'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()
const idx = computed(() => monthIndexes(props.data, props.state.period))
const months = computed(() => idx.value.map((i) => props.data.meta.months[i]))
const src = computed(() =>
  props.state.excl
    ? props.data.interest.consultationsByMonth.excl
    : props.data.interest.consultationsByMonth.all
)
const values = computed(() => idx.value.map((i) => est(src.value[i], props.data, i)))
const gaps = computed(() =>
  idx.value
    .map((i, k) => ({ i, k }))
    .filter(
      ({ i }) =>
        props.data.usage.connectedByMonth.all[i] === 0 &&
        props.data.usage.anonymous.pageviewsByMonth[i] === 0
    )
    .map(({ k }) => k)
)
const total = computed(() => values.value.reduce((a, b) => a + b, 0))
const c = computed(() => props.data.content)
const viewed = computed(() => c.value.total - pick(c.value.neverViewed, props.state))
</script>

<template>
  <section class="db-card">
    <header class="db-card-head">
      <h3>{{ t('dashboard.consultations.title') }}</h3>
      <p>{{ t('dashboard.consultations.intro') }}</p>
    </header>
    <div class="cs-kpis">
      <div class="kpi">
        <span class="kpi-n">≈ {{ fmt(total) }}</span>
        <span class="kpi-l">{{ t('dashboard.consultations.total') }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-n">{{ viewed }} / {{ c.total }}</span>
        <span class="kpi-l">
          {{ t('dashboard.consultations.viewed', { pct: pct(viewed, c.total) }) }}
        </span>
      </div>
    </div>
    <ChartMonthly
      :months="months"
      :gaps="gaps"
      :series="[
        {
          name: t('dashboard.consultations.serie'),
          values,
          type: 'bar',
          color: '#00dba7',
          approx: true,
        },
      ]"
    />
  </section>
</template>

<style scoped>
.cs-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}
</style>
