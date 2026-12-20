<script setup lang="ts">
// Encart discret : visites sans connexion (même coefficient d'estimation que pour les membres).
import { fmt, est, monthIndexes, type ViewState } from './dashboardUtils'
import type { DashboardData } from '~/server/utils/dashboard/types'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()

const a = computed(() => props.data.usage.anonymous)
const idx = computed(() => monthIndexes(props.data, props.state.period))
const pages = computed(() =>
  idx.value.reduce((s, i) => s + est(a.value.pageviewsByMonth[i] ?? 0, props.data, i), 0)
)
// Moyenne des visiteurs mensuels (les visiteurs ne s'additionnent pas d'un mois à l'autre)
const avgVisitors = computed(() => {
  const v = idx.value.map((i) => est(a.value.visitorsByMonth[i] ?? 0, props.data, i))
  return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : 0
})
</script>

<template>
  <aside class="an">
    <h4>{{ t('dashboard.anonymous.title') }}</h4>
    <p>{{ t('dashboard.anonymous.text', { visitors: fmt(avgVisitors), pages: fmt(pages) }) }}</p>
  </aside>
</template>

<style scoped>
.an {
  border-radius: 12px;
  padding: 16px 22px;
  color: var(--db-muted);
  background: var(--db-soft);
}

.an h4 {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--db-ink);
}

.an p {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
}
</style>
