<script setup lang="ts">
// Page d'admin du portail : charge le JSON du tableau de bord et l'affiche.
// Import (serveur) et visualisation (composants) restent séparés : cette page ne fait qu'un appel.
import { useDashboardStream } from '~/composables/useDashboardStream'
import DashboardView from '~/components/dashboard/DashboardView.vue'
import { computed, onMounted } from 'vue'

const { t } = useNuxtI18n()

// TODO (équipe Projects) : ajouter definePageMeta({ middleware: [...] }) avec le middleware admin du portail
// useHead({ title: t('dashboard.page.title') })

// Flux SSE : le calcul peut être long, on affiche son avancement
const { data, pending, error, progress, load } = useDashboardStream()
onMounted(() => load()) // le jeton n'est disponible que dans le navigateur

const reload = () => load()
const recompute = () => load(true)

const progressText = computed(() => {
  const p = progress.value
  if (!p) return t('dashboard.page.loading')
  const label = t(`dashboard.page.steps.${p.step}`)
  return p.step === 'projects' && p.total ? `${label} (${p.done} / ${p.total})` : label
})
const errorText = computed(() => {
  const s = error.value?.statusCode
  if (s === 401) return t('dashboard.page.error401')
  if (s === 403) return t('dashboard.page.error403')
  return t('dashboard.page.errorOther')
})
</script>

<template>
  <main class="dbp">
    <div v-if="pending" class="dbp-state dbp-loading">
      <div class="dbp-row">
        <span class="dbp-spin" aria-hidden="true" />
        <span aria-live="polite">{{ progressText }}</span>
      </div>
      <div
        class="dbp-bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="progress?.percent ?? 0"
      >
        <div class="dbp-bar-fill" :style="{ width: `${progress?.percent ?? 0}%` }" />
      </div>
    </div>
    <div v-else-if="error" class="dbp-state dbp-err">
      {{ errorText }}
      <button class="dbp-btn" @click="reload()">{{ t('dashboard.page.retry') }}</button>
    </div>
    <template v-else-if="data">
      <DashboardView :data="data" />
      <p class="dbp-foot">
        <button class="dbp-link" @click="recompute">{{ t('dashboard.page.refresh') }}</button>
      </p>
    </template>
  </main>
</template>

<style scoped>
.dbp {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px 16px 48px;
}

.dbp-state {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 40px 24px;
  border-radius: 12px;
  background: var(--primary-lighter, #f0fffb);
  color: var(--almost-black, #101010);
  font-size: 15px;
}

.dbp-loading {
  flex-direction: column;
  align-items: stretch;
}

.dbp-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dbp-bar {
  height: 6px;
  border-radius: 3px;
  background: var(--primary-light, #99ffe7);
  overflow: hidden;
}

.dbp-bar-fill {
  height: 100%;
  background: var(--primary-dark, #1d727c);
  transition: width 0.3s ease;
}

.dbp-err {
  background: #fff4ef;
  border-left: 3px solid var(--salmon, #ff9473);
  justify-content: space-between;
}

.dbp-spin {
  width: 18px;
  height: 18px;
  border: 2px solid var(--primary-light, #99ffe7);
  border-top-color: var(--primary-dark, #1d727c);
  border-radius: 50%;
  animation: dbp 0.8s linear infinite;
}

@keyframes dbp {
  to {
    transform: rotate(360deg);
  }
}

.dbp-btn {
  border: 1px solid var(--primary-dark, #1d727c);
  background: var(--primary-dark, #1d727c);
  color: #fff;
  border-radius: 50px;
  padding: 8px 24px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.dbp-foot {
  text-align: right;
  margin-top: 12px;
}

.dbp-link {
  border: 1px solid var(--primary-dark, #1d727c);
  background: #fff;
  color: var(--primary-dark, #1d727c);
  border-radius: 50px;
  padding: 6px 18px;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
</style>
