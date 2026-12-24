<script setup lang="ts">
// Tableau de bord d'un portail : affiche le JSON produit par /api/admin/dashboard.
// Aucun appel d'API ici : la page parente fournit `data`.
import { reactive, computed, ref, onMounted, onBeforeUnmount } from 'vue'
import type { DashboardData } from '~/server/utils/dashboard/types'
import DashboardConsultations from './DashboardConsultations.vue'
import { monthLabel, type ViewState } from './dashboardUtils'
import DashboardCategories from './DashboardCategories.vue'
import DashboardTopFiches from './DashboardTopFiches.vue'
import DashboardCommunity from './DashboardCommunity.vue'
import DashboardAnonymous from './DashboardAnonymous.vue'
import DashboardActivity from './DashboardActivity.vue'
import DashboardContent from './DashboardContent.vue'
import DashboardGroups from './DashboardGroups.vue'
import DashboardFunnel from './DashboardFunnel.vue'

const props = defineProps<{ data: DashboardData }>()
const state = reactive<ViewState>({ excl: false, period: 'all', groupLevel: 'level1' })

const { t, locale } = useNuxtI18n()

const meta = computed(() => props.data.meta)
const hasExcl = computed(() => meta.value.excludedAccounts.resolved > 0)
// Sans Mixpanel, les blocs fondés sur la mesure d'audience sont masqués
const hasMixpanel = computed(() => meta.value.sources?.mixpanel !== false)
const mixpanelError = computed(() => !!meta.value.sources?.mixpanelError)
const lastYear = computed(
  () =>
    Object.keys(meta.value.coverage.byYear ?? {})
      .sort()
      .pop() ?? ''
)
const lastYearCov = computed(() => meta.value.coverage.byYear?.[lastYear.value])
// Apparition des blocs au défilement (déclenche aussi l'animation des graphiques)
const root = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null
onMounted(() => {
  const cards = [...(root.value?.querySelectorAll('.db-card') ?? [])]
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduce || !('IntersectionObserver' in window)) {
    cards.forEach((c) => c.classList.add('is-in'))
    return
  }
  io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in')
          io?.unobserve(e.target)
        }
      }),
    { threshold: 0.12 }
  )
  cards.forEach((c) => io!.observe(c))
})
onBeforeUnmount(() => io?.disconnect())
const updated = computed(() =>
  new Date(meta.value.generatedAt).toLocaleString(locale.value, {
    dateStyle: 'long',
    timeStyle: 'short',
  })
)
</script>

<template>
  <div ref="root" class="db">
    <header class="db-head">
      <div>
        <h2>{{ t('dashboard.header.title', { org: meta.orgName }) }}</h2>
        <p class="db-sub">
          {{
            t('dashboard.header.since', { opening: monthLabel(meta.openingMonth, true), updated })
          }}
        </p>
      </div>
      <div class="db-controls">
        <label>
          {{ t('dashboard.header.period') }}
          <select v-model="state.period">
            <option value="all">{{ t('dashboard.header.periodAll') }}</option>
            <option value="12m">{{ t('dashboard.header.period12m') }}</option>
            <option value="ytd">{{ t('dashboard.header.periodYtd') }}</option>
          </select>
        </label>
        <label v-if="hasExcl" class="db-toggle" :title="meta.excludedAccounts.labels.join(', ')">
          <input v-model="state.excl" type="checkbox" />
          {{ t('dashboard.header.hideTeam', { names: meta.excludedAccounts.labels.join(', ') }) }}
        </label>
      </div>
    </header>

    <p v-if="lastYearCov && lastYearCov.factor > 1.05" class="db-notice">
      {{
        t('dashboard.header.notice', { year: lastYear, pct: Math.round(lastYearCov.ratio * 100) })
      }}
    </p>

    <p v-if="mixpanelError" class="db-notice">
      {{ t('dashboard.header.mixpanelUnavailable') }}
    </p>
    <p v-else-if="!hasMixpanel" class="db-notice">{{ t('dashboard.header.noMixpanel') }}</p>

    <DashboardFunnel :data="data" :state="state" />
    <template v-if="hasMixpanel">
      <DashboardActivity :data="data" :state="state" />
      <DashboardConsultations :data="data" :state="state" />
      <DashboardTopFiches :data="data" :state="state" />
      <DashboardCategories :data="data" :state="state" />
      <DashboardGroups :data="data" :state="state" />
    </template>
    <DashboardContent :data="data" :state="state" />
    <DashboardCommunity :data="data" :state="state" />
    <DashboardAnonymous v-if="hasMixpanel" :data="data" :state="state" />
  </div>
</template>

<style>
/* ---- Style aligné sur le portail Projects : police du portail, menthe / sarcelle, cartes bordées, boutons en pastille ----
   Les couleurs reprennent les variables CSS du portail (--primary, --primary-dark…) ; les valeurs après la virgule
   ne servent que si le tableau de bord est affiché hors du portail. */
.db {
  --db-ink: var(--black, #000);
  --db-text: var(--almost-black, #101010);
  --db-muted: #5f6b73;
  --db-line: var(--primary, #00dba7);
  --db-soft: var(--primary-lighter, #f0fffb);
  --db-teal: var(--primary-dark, #1d727c);
  --db-mint: var(--primary, #00dba7);
  --db-mint-light: var(--primary-light, #99ffe7);
  --db-salmon: var(--salmon, #ff9473);
  --db-yellow: var(--yellow, #fc0);
  --db-accent: var(--db-teal);
  --db-accent-2: var(--db-mint);

  font-family: var(--db-font); /* sans --db-font : police du portail (héritée) */
  color: var(--db-text);
  display: grid;
  gap: 24px;
}

.db-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.db-head h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--db-ink);
}

.db-sub {
  margin: 6px 0 0;
  color: var(--db-teal);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.db-controls {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: center;
  font-size: 14px;
  font-weight: 700;
  color: var(--db-teal);
}

.db-controls select {
  margin-left: 8px;
  padding: 6px 30px 6px 14px;
  border: 1px solid var(--db-teal);
  border-radius: 50px;
  background-color: #fff;
  color: var(--db-teal);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  appearance: none;
  background-image:
    linear-gradient(45deg, transparent 50%, var(--db-teal) 50%),
    linear-gradient(135deg, var(--db-teal) 50%, transparent 50%);
  background-position:
    calc(100% - 16px) 52%,
    calc(100% - 11px) 52%;
  background-size: 5px 5px;
  background-repeat: no-repeat;
  cursor: pointer;
}

.db-toggle {
  display: flex;
  gap: 8px;
  align-items: center;
  cursor: pointer;
  font-weight: 400;
  color: var(--db-text);
}

.db-toggle input {
  accent-color: var(--db-teal);
  width: 16px;
  height: 16px;
}

.db-notice {
  margin: 0;
  padding: 12px 16px;
  background: #fffbe6;
  border-left: 3px solid var(--db-yellow);
  border-radius: 4px 12px 12px 4px;
  font-size: 13px;
  line-height: 1.5;
}

.db-card {
  background: #fff;
  border: 1px solid var(--db-line);
  border-radius: 12px;
  padding: 24px 26px;
  opacity: 0;
  transform: translateY(14px);
  transition:
    opacity 0.6s ease,
    transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.db-card.is-in {
  opacity: 1;
  transform: none;
}

.db-card-head h3 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 700;
  color: var(--db-ink);
}

.db-card-head p {
  margin: 0 0 18px;
  color: var(--db-muted);
  font-size: 14px;
  line-height: 1.5;
}

/* Chiffres clés : fond menthe très clair, comme le bandeau de recherche du portail */
.db .kpi {
  background: var(--db-soft);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
}

.db .kpi-n {
  font-size: 26px;
  font-weight: 700;
  color: var(--db-teal);
  font-variant-numeric: tabular-nums;
}

.db .kpi-l {
  font-size: 13px;
  color: var(--db-text);
  margin-top: 2px;
  line-height: 1.4;
}

/* Sélecteurs : comme l'interrupteur « Grid / List » du portail */
.db .tf-switch {
  display: inline-flex;
  border: 1px solid var(--db-teal);
  border-radius: 50px;
  overflow: hidden;
}

.db .tf-switch button {
  border: 0;
  background: #fff;
  padding: 5px 14px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--db-teal);
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
}

.db .tf-switch button.on {
  background: var(--db-teal);
  color: #fff;
  border-radius: 50px;
}

.db .tf-switch button:not(.on):hover {
  background: var(--db-soft);
}

/* Encadrés */
.db .tf-note,
.db .tf-tip {
  margin: 16px 0 0;
  font-size: 13px;
  line-height: 1.5;
  padding: 10px 14px;
  border-radius: 4px 12px 12px 4px;
  color: var(--db-text);
}

.db .tf-note {
  background: #fff4ef;
  border-left: 3px solid var(--db-salmon);
}

.db .tf-tip {
  background: var(--db-soft);
  border-left: 3px solid var(--db-mint);
}

/* Animations : barres qui poussent quand le bloc apparaît (désactivées si l'utilisateur limite les animations) */
@keyframes db-grow-y {
  from {
    transform: scaleY(0);
  }
}

@keyframes db-grow-x {
  from {
    transform: scaleX(0);
  }
}

@keyframes db-draw {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

.db-card .db-anim-y,
.db-card .db-anim-x {
  transform-box: fill-box;
}

.db-card .db-anim-y {
  transform-origin: 50% 100%;
}

.db-card .db-anim-x {
  transform-origin: 0 50%;
}

.db-card:not(.is-in) .db-anim-y {
  transform: scaleY(0);
}

.db-card:not(.is-in) .db-anim-x {
  transform: scaleX(0);
}

.db-card.is-in .db-anim-y {
  animation: db-grow-y 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  animation-delay: calc(var(--i, 0) * 22ms);
}

.db-card.is-in .db-anim-x {
  animation: db-grow-x 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  animation-delay: calc(var(--i, 0) * 60ms);
}

.db-card .db-anim-line {
  stroke-dasharray: 1;
}

.db-card:not(.is-in) .db-anim-line {
  stroke-dashoffset: 1;
}

.db-card.is-in .db-anim-line {
  animation: db-draw 1.2s ease-out both 0.2s;
}

@media (prefers-reduced-motion: reduce) {
  .db-card {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .db-card .db-anim-y,
  .db-card .db-anim-x,
  .db-card .db-anim-line {
    animation: none !important;
    transform: none !important;
    stroke-dashoffset: 0 !important;
  }
}
</style>
