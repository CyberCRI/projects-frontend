<script setup lang="ts">
// Page d'admin du portail : charge le JSON du tableau de bord et l'affiche.
// Import (serveur) et visualisation (composants) restent séparés : cette page ne fait qu'un appel.
import DashboardView from '~/components/dashboard/DashboardView.vue'
import type { DashboardData } from '~/server/utils/dashboard/types'
import { useDashboardAuth } from '~/composables/useDashboardAuth'
import { computed, ref } from 'vue'

const { t } = useNuxtI18n()

// TODO (équipe Projects) : ajouter definePageMeta({ middleware: [...] }) avec le middleware admin du portail
// useHead({ title: t('dashboard.page.title') })

const auth = useDashboardAuth()
const refresh = ref(false)
const {
  data,
  pending,
  error,
  refresh: reload,
} = useFetch<DashboardData>('/api/admin/dashboard', {
  server: false, // le jeton n'est disponible que dans le navigateur
  query: computed(() => (refresh.value ? { refresh: '1' } : {})),
  headers: computed(() => {
    const h = auth()
    return h ? { Authorization: h } : {}
  }),
  watch: false,
})

async function recompute() {
  refresh.value = true
  await reload()
  refresh.value = false
}
const errorText = computed(() => {
  const s = (error.value as any)?.statusCode
  if (s === 401) return t('dashboard.page.error401')
  if (s === 403) return t('dashboard.page.error403')
  return t('dashboard.page.errorOther')
})
</script>

<template>
  <main class="dbp">
    <div v-if="pending" class="dbp-state">
      <span class="dbp-spin" aria-hidden="true" />
      {{ t('dashboard.page.loading') }}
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
