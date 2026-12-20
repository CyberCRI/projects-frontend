<script setup lang="ts">
// Personnes connectées par mois, nouvelles venues, et taux de retour.
import { fmt, pct, pick, est, monthIndexes, type ViewState } from './dashboardUtils'
import type { DashboardData } from '~/server/utils/dashboard/types'
import ChartMonthly from './ChartMonthly.vue'

const { t, locale } = useNuxtI18n()

const props = defineProps<{ data: DashboardData; state: ViewState }>()
const idx = computed(() => monthIndexes(props.data, props.state.period))
const u = computed(() => props.data.usage)
const sel = (arr: string[]) => idx.value.map((i) => arr[i])
const series = (p: { all: number[]; excl: number[] }) => (props.state.excl ? p.excl : p.all)

// Mois sans aucune mesure (interruption du suivi)
const gaps = computed(() =>
  idx.value
    .map((i, k) => ({ i, k }))
    .filter(
      ({ i }) =>
        u.value.connectedByMonth.all[i] === 0 && u.value.anonymous.pageviewsByMonth[i] === 0
    )
    .map(({ k }) => k)
)

const connected = computed(() =>
  idx.value.map((i) => est(series(u.value.connectedByMonth)[i], props.data, i))
)
const newcomers = computed(() =>
  idx.value.map((i) => est(series(u.value.newConnectedByMonth)[i], props.data, i))
)
const months = computed(() => sel(props.data.meta.months))

const ret = computed(() => {
  const r = u.value.returning
  const total = pick(r.total, props.state)
  return {
    total,
    two: pct(pick(r.atLeast2Months, props.state), total),
    three: pct(pick(r.atLeast3Months, props.state), total),
  }
})
const avg = computed(() => {
  const v = connected.value.filter((_, k) => !gaps.value.includes(k))
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0
})
const peak = computed(() => {
  let best = 0
  connected.value.forEach((v, k) => {
    if (v > connected.value[best]) best = k
  })
  return best
})
</script>

<template>
  <section class="db-card">
    <header class="db-card-head">
      <h3>{{ t('dashboard.activity.title') }}</h3>
      <p>{{ t('dashboard.activity.intro') }}</p>
    </header>
    <div class="act-kpis">
      <div class="kpi">
        <span class="kpi-n">≈ {{ fmt(avg) }}</span>
        <span class="kpi-l">{{ t('dashboard.activity.avg') }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-n">≈ {{ fmt(connected[peak] ?? 0) }}</span>
        <span class="kpi-l">
          {{
            t('dashboard.activity.peak', {
              month: months[peak]
                ? new Date(months[peak] + '-01').toLocaleDateString(locale, {
                    month: 'long',
                    year: 'numeric',
                  })
                : '',
            })
          }}
        </span>
      </div>
      <div class="kpi">
        <span class="kpi-n">{{ ret.two }} %</span>
        <span class="kpi-l">{{ t('dashboard.activity.return2') }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-n">{{ ret.three }} %</span>
        <span class="kpi-l">{{ t('dashboard.activity.return3') }}</span>
      </div>
    </div>
    <ChartMonthly
      :months="months"
      :gaps="gaps"
      :series="[
        {
          name: t('dashboard.activity.serieConnected'),
          values: connected,
          type: 'bar',
          color: '#1d727c',
          approx: true,
        },
        {
          name: t('dashboard.activity.serieNew'),
          values: newcomers,
          type: 'bar',
          color: '#00dba7',
          approx: true,
        },
      ]"
    />
    <p class="act-note">{{ t('dashboard.activity.note') }}</p>
  </section>
</template>

<style scoped>
.act-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.act-note {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--db-muted);
}
</style>
