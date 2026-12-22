<script setup lang="ts">
// Catégories du portail les plus consultées : part des consultations de fiches.
import type { DashboardData } from '~/server/utils/dashboard/types'
import { pick, est, fmt, type ViewState } from './dashboardUtils'
import ChartBars from './ChartBars.vue'

const { t } = useNuxtI18n()

const props = defineProps<{ data: DashboardData; state: ViewState }>()
const items = computed(() => {
  const rows = props.data.interest.categories
    .map((c) => ({
      key: c.key,
      label: c.label,
      value: est(pick(c.views, props.state), props.data),
    }))
    .filter((r) => r.value > 0)
  const total = rows.reduce((s, r) => s + r.value, 0) || 1
  return rows
    .sort((a, b) => b.value - a.value)
    .map((r) => {
      const p = (r.value / total) * 100
      return {
        ...r,
        display: p < 1 ? t('dashboard.categories.lessThan1') : `${Math.round(p)} %`,
        sub: `≈ ${fmt(r.value)}`,
        href: `/categories/${r.key}`,
      }
    })
})
</script>

<template>
  <section class="db-card">
    <header class="db-card-head">
      <h3>{{ t('dashboard.categories.title') }}</h3>
      <p>{{ t('dashboard.categories.intro') }}</p>
    </header>
    <ChartBars :items="items" color="#ff9473" :limit="10" :initial="5" />
  </section>
</template>
