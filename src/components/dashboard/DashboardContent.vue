<script setup lang="ts">
// Contenu du portail : fiches créées mois par mois, total cumulé, et répartition par visibilité.
import { fmt, pct, monthIndexes, type ViewState } from './dashboardUtils'
import type { DashboardData } from '~/server/utils/dashboard/types'
import ChartMonthly from './ChartMonthly.vue'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()

const c = computed(() => props.data.content)
const idx = computed(() => monthIndexes(props.data, props.state.period))
const months = computed(() => idx.value.map((i) => props.data.meta.months[i]))
const created = computed(() => idx.value.map((i) => c.value.createdByMonth[i] ?? 0))
const cumul = computed(() =>
  idx.value.map((i) => c.value.createdByMonth.slice(0, i + 1).reduce((a, b) => a + b, 0))
)
// Indicateur indépendant de la période (sinon redondant avec le total quand la période = depuis l'ouverture)
const created12 = computed(() => c.value.createdByMonth.slice(-12).reduce((a, b) => a + b, 0))
const vis = computed(() => [
  {
    key: 'public',
    label: t('dashboard.content.public'),
    hint: t('dashboard.content.publicHint'),
    n: c.value.byVisibility.public,
    color: '#00dba7',
  },
  {
    key: 'org',
    label: t('dashboard.content.org'),
    hint: t('dashboard.content.orgHint'),
    n: c.value.byVisibility.org,
    color: '#1d727c',
  },
  {
    key: 'private',
    label: t('dashboard.content.private'),
    hint: t('dashboard.content.privateHint'),
    n: c.value.byVisibility.private,
    color: '#ff9473',
  },
])
</script>

<template>
  <section class="db-card">
    <header class="db-card-head">
      <h3>{{ t('dashboard.content.title') }}</h3>
      <p>{{ t('dashboard.content.intro') }}</p>
    </header>
    <div class="ct-kpis">
      <div class="kpi">
        <span class="kpi-n">{{ fmt(c.total) }}</span>
        <span class="kpi-l">{{ t('dashboard.content.total') }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-n">{{ fmt(created12) }}</span>
        <span class="kpi-l">{{ t('dashboard.content.created12') }}</span>
      </div>
    </div>
    <ChartMonthly
      :months="months"
      :series="[
        {
          name: t('dashboard.content.serieCreated'),
          values: created,
          type: 'bar',
          color: '#6cd5ff',
        },
        { name: t('dashboard.content.serieTotal'), values: cumul, type: 'line', color: '#1d727c' },
      ]"
      :height="220"
    />

    <h4 class="ct-sub">{{ t('dashboard.content.whoCanRead') }}</h4>
    <div class="ct-stack" role="img" :aria-label="vis.map((v) => `${v.label} : ${v.n}`).join(', ')">
      <span
        v-for="(v, i) in vis.filter((v) => v.n > 0)"
        :key="v.key"
        class="db-anim-x"
        :style="{ width: (v.n / c.total) * 100 + '%', background: v.color, '--i': i * 4 }"
      >
        {{ pct(v.n, c.total) }} %
      </span>
    </div>
    <ul class="ct-legend">
      <li v-for="v in vis" :key="v.key">
        <i :style="{ background: v.color }" />
        <b>{{ v.n }}</b>
        {{ v.label.toLowerCase() }}
        <small>· {{ v.hint }}</small>
      </li>
    </ul>
    <p v-if="c.byVisibility.private" class="tf-note">
      {{
        t('dashboard.content.privateNote', { n: c.byVisibility.private }, c.byVisibility.private)
      }}
    </p>
  </section>
</template>

<style scoped>
.ct-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.ct-sub {
  margin: 26px 0 10px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--db-ink);
}

.ct-stack {
  display: flex;
  height: 28px;
  border-radius: 999px;
  overflow: hidden;
  background: #eef2f6;
}

.ct-stack span {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.ct-legend {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: grid;
  gap: 4px;
  font-size: 14px;
  color: var(--db-text);
}

.ct-legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 8px;
}

.ct-legend small {
  color: var(--db-muted);
}
</style>
