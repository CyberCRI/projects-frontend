<script setup lang="ts">
// Contributeurs : personnes qui ont créé, modifié ou commenté des fiches, par type d'action ; commentaires.
import type { DashboardData } from '~/server/utils/dashboard/types'
import { pick, est, fmt, type ViewState } from './dashboardUtils'
import ChartBars from './ChartBars.vue'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()

const cm = computed(() => props.data.community)
const contributors = computed(() => est(pick(cm.value.contributors, props.state), props.data))
const items = computed(() =>
  cm.value.byAction
    // Les actions lues dans la base (exact) ne sont pas corrigées et s'affichent sans « ≈ »
    .map((a) => {
      const v = a.exact ? pick(a.users, props.state) : est(pick(a.users, props.state), props.data)
      return {
        key: a.key,
        label:
          t(`dashboard.community.actions.${a.key}`) === `dashboard.community.actions.${a.key}`
            ? a.label
            : t(`dashboard.community.actions.${a.key}`),
        value: v,
        display: a.exact ? fmt(v) : `≈ ${fmt(v)}`,
      }
    })
    .filter((a) => a.value > 0)
    .sort((a, b) => b.value - a.value)
)
</script>

<template>
  <section class="db-card">
    <header class="db-card-head">
      <h3>{{ t('dashboard.community.title') }}</h3>
      <p>{{ t('dashboard.community.intro') }}</p>
    </header>
    <div class="co-kpis">
      <div class="kpi">
        <span class="kpi-n">≈ {{ fmt(contributors) }}</span>
        <span class="kpi-l">{{ t('dashboard.community.contributors') }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-n">{{ fmt(cm.comments.total) }}</span>
        <span class="kpi-l">
          {{
            t(
              'dashboard.community.comments',
              { f: cm.comments.fichesWithComments },
              cm.comments.total
            )
          }}
        </span>
      </div>
    </div>
    <h4 class="co-sub">{{ t('dashboard.community.byAction') }}</h4>
    <ChartBars :items="items" color="#1d727c" />
    <p class="tf-tip">
      {{ t('dashboard.community.tip') }}
    </p>
  </section>
</template>

<style scoped>
.co-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-bottom: 6px;
}

.co-sub {
  margin: 22px 0 10px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--db-ink);
}
</style>
