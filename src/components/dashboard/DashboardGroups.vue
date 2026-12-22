<script setup lang="ts">
// Groupes les plus consultés : consultations des fiches portées par le groupe,
// ou visites de la page du groupe ; au niveau du groupe lui-même ou de son groupe de 1er niveau.
import type { DashboardData } from '~/server/utils/dashboard/types'
import { pick, est, type ViewState } from './dashboardUtils'
import ChartBars from './ChartBars.vue'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()

const level = ref<'direct' | 'level1'>('level1')
const measure = ref<'fiches' | 'pages'>('fiches')
const items = computed(() => {
  const src =
    measure.value === 'fiches' ? props.data.interest.fichesByGroup : props.data.interest.groupPages
  return src[level.value]
    .map((g) => ({
      key: g.key,
      label: g.label,
      value: est(pick(g.views, props.state), props.data),
      href: level.value === 'direct' ? `/group/${g.key}` : undefined,
    }))
    .filter((g) => g.value > 0)
    .sort((a, b) => b.value - a.value)
})
</script>

<template>
  <section class="db-card">
    <header class="db-card-head gr-head">
      <div>
        <h3>{{ t('dashboard.groups.title') }}</h3>
        <p v-if="measure === 'fiches'">{{ t('dashboard.groups.introFiches') }}</p>
        <p v-else>{{ t('dashboard.groups.introPages') }}</p>
      </div>
      <div class="gr-switches">
        <div class="tf-switch" role="group" aria-label="Niveau">
          <button :class="{ on: level === 'level1' }" @click="level = 'level1'">
            {{ t('dashboard.groups.level1') }}
          </button>
          <button :class="{ on: level === 'direct' }" @click="level = 'direct'">
            {{ t('dashboard.groups.direct') }}
          </button>
        </div>
        <div class="tf-switch" role="group" aria-label="Mesure">
          <button :class="{ on: measure === 'fiches' }" @click="measure = 'fiches'">
            {{ t('dashboard.groups.fiches') }}
          </button>
          <button :class="{ on: measure === 'pages' }" @click="measure = 'pages'">
            {{ t('dashboard.groups.pages') }}
          </button>
        </div>
      </div>
    </header>
    <p v-if="level === 'level1'" class="gr-hint">{{ t('dashboard.groups.level1Hint') }}</p>
    <ChartBars
      :key="level + measure"
      :items="items"
      color="#1d727c"
      approx
      :limit="10"
      :initial="5"
    />
  </section>
</template>

<style scoped>
.gr-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.gr-switches {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.gr-hint {
  margin: -4px 0 12px;
  font-size: 12px;
  color: #6b7280;
}
</style>
