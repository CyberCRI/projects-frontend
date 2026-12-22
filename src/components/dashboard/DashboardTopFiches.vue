<script setup lang="ts">
// Les 10 fiches les plus consultées par les membres (depuis l'ouverture),
// en nombre de consultations ou en nombre de lecteurs (personnes distinctes).
import type { DashboardData } from '~/server/utils/dashboard/types'
import { pick, est, type ViewState } from './dashboardUtils'
import ChartBars from './ChartBars.vue'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()

const mode = ref<'views' | 'readers'>('views')
const VIS: Record<string, string | undefined> = { private: t('dashboard.topFiches.private') }
const items = computed(() => {
  const list =
    mode.value === 'views'
      ? props.data.interest.topFiches
      : (props.data.interest.topFichesByReaders ?? [])
  return list
    .map((t) => ({
      key: t.key,
      label: t.label,
      value: est(pick(mode.value === 'views' ? t.views : t.readers, props.state), props.data),
      badge: VIS[t.visibility],
      href: `/projects/${t.key}/summary`,
    }))
    .sort((a, b) => b.value - a.value)
})
const nbPrivate = computed(() => items.value.filter((i) => i.badge).length)
</script>

<template>
  <section class="db-card">
    <header class="db-card-head tf-head">
      <div>
        <h3>{{ t('dashboard.topFiches.title') }}</h3>
        <p v-if="mode === 'views'">{{ t('dashboard.topFiches.introViews') }}</p>
        <p v-else>{{ t('dashboard.topFiches.introReaders') }}</p>
      </div>
      <div class="tf-switch" role="group" aria-label="Mesure">
        <button :class="{ on: mode === 'views' }" @click="mode = 'views'">
          {{ t('dashboard.topFiches.views') }}
        </button>
        <button :class="{ on: mode === 'readers' }" @click="mode = 'readers'">
          {{ t('dashboard.topFiches.readers') }}
        </button>
      </div>
    </header>
    <ChartBars :items="items" :color="mode === 'views' ? '#00dba7' : '#1d727c'" approx />
    <p v-if="nbPrivate" class="tf-note">
      {{ t('dashboard.topFiches.privateNote', { n: nbPrivate }, nbPrivate) }}
    </p>
  </section>
</template>

<style scoped>
.tf-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  flex-wrap: wrap;
}
</style>
