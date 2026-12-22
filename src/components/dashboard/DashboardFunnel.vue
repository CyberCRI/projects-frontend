<script setup lang="ts">
// Entonnoir : invités → comptes activés → déjà connectés → contributeurs (estimés).
import { fmt, pct, pick, est, type ViewState } from './dashboardUtils'
import type { DashboardData } from '~/server/utils/dashboard/types'

const props = defineProps<{ data: DashboardData; state: ViewState }>()

const { t } = useNuxtI18n()

const steps = computed(() => {
  const f = props.data.funnel
  // Sans Mixpanel : contributeurs = auteurs de commentaires lus dans la base, valeur exacte
  const exact = props.data.meta.sources?.mixpanel === false
  const measured = pick(f.contributors, props.state)
  const contrib = exact ? measured : Math.min(est(measured, props.data), f.loggedIn)
  return [
    {
      label: t('dashboard.funnel.invited'),
      value: f.invited,
      note: t('dashboard.funnel.invitedNote'),
    },
    {
      label: t('dashboard.funnel.activated'),
      value: f.activated,
      note: t('dashboard.funnel.activatedNote'),
    },
    {
      label: t('dashboard.funnel.loggedIn'),
      value: f.loggedIn,
      note: t('dashboard.funnel.loggedInNote'),
    },
    {
      label: t('dashboard.funnel.contributors'),
      value: contrib,
      note: exact
        ? t('dashboard.funnel.contributorsExactNote')
        : t('dashboard.funnel.contributorsNote', { n: fmt(measured) }),
      estimated: !exact,
    },
  ]
})
const max = computed(() => steps.value[0].value || 1)
</script>

<template>
  <section class="db-card">
    <header class="db-card-head">
      <h3>{{ t('dashboard.funnel.title') }}</h3>
      <p>{{ t('dashboard.funnel.intro') }}</p>
    </header>
    <ol class="funnel">
      <li v-for="(s, i) in steps" :key="s.label">
        <div class="funnel-label">
          <span class="funnel-name">{{ s.label }}</span>
          <span class="funnel-note">{{ s.note }}</span>
        </div>
        <div class="funnel-track">
          <div
            class="funnel-bar db-anim-x"
            :class="{ est: s.estimated }"
            :style="{ width: Math.max(2, (s.value / max) * 100) + '%', '--i': i * 3 }"
          />
        </div>
        <div class="funnel-value">
          <strong>{{ s.estimated ? '≈ ' : '' }}{{ fmt(s.value) }}</strong>
          <span v-if="i > 0" class="funnel-rate">
            {{ t('dashboard.funnel.rate', { pct: pct(s.value, steps[i - 1].value) }) }}
          </span>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.funnel {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
}

.funnel li {
  display: grid;
  grid-template-columns: 240px 1fr 190px;
  gap: 16px;
  align-items: center;
}

.funnel-name {
  display: block;
  font-weight: 700;
  color: var(--db-ink);
}

.funnel-note {
  display: block;
  font-size: 12px;
  color: var(--db-muted);
}

.funnel-track {
  background: var(--db-soft);
  border-radius: 999px;
  height: 22px;
  overflow: hidden;
}

.funnel-bar {
  height: 100%;
  background: var(--db-accent);
  border-radius: 999px;
  transition: width 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.funnel-bar.est {
  background: repeating-linear-gradient(
    135deg,
    var(--db-accent) 0 8px,
    var(--db-accent-2) 8px 16px
  );
}

.funnel-value strong {
  color: var(--db-ink);
  font-size: 22px;
  font-variant-numeric: tabular-nums;
}

.funnel-rate {
  display: block;
  font-size: 12px;
  color: var(--db-muted);
}

@media (width <= 720px) {
  .funnel li {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}
</style>
