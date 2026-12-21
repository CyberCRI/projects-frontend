<script setup lang="ts">
// Liste classée avec barres horizontales (HTML/CSS, sans bibliothèque).
import { fmt } from './dashboardUtils'
import { computed, ref } from 'vue'

export interface BarItem {
  key: string
  label: string
  value: number
  badge?: string
  href?: string
  display?: string
  sub?: string
}

const { t } = useNuxtI18n()

// limit : nombre maximum d'éléments ; initial : nombre affiché avant « Voir plus ».
const props = defineProps<{
  items: BarItem[]
  color?: string
  approx?: boolean
  unit?: string
  limit?: number
  initial?: number
}>()
const open = ref(false)
const capped = computed(() => props.items.slice(0, props.limit ?? props.items.length))
const shown = computed(() =>
  open.value || !props.initial ? capped.value : capped.value.slice(0, props.initial)
)
const hidden = computed(() => capped.value.length - shown.value.length)
const max = computed(() => Math.max(1, ...capped.value.map((i) => i.value)))
</script>

<template>
  <ol class="cb">
    <li v-for="(it, i) in shown" :key="it.key">
      <span class="cb-rank">{{ i + 1 }}</span>
      <span class="cb-label">
        <a v-if="it.href" :href="it.href">{{ it.label }}</a>
        <template v-else>{{ it.label }}</template>
        <span v-if="it.badge" class="cb-badge">{{ it.badge }}</span>
      </span>
      <span class="cb-track">
        <span
          class="cb-fill db-anim-x"
          :style="{ width: (it.value / max) * 100 + '%', background: color ?? '#1d727c', '--i': i }"
        />
      </span>
      <span class="cb-val">
        <template v-if="it.display">{{ it.display }}</template>
        <template v-else>
          {{ approx ? '≈ ' : '' }}{{ fmt(it.value) }}
          <small v-if="unit">{{ unit }}</small>
        </template>
        <small v-if="it.sub" class="cb-sub">{{ it.sub }}</small>
      </span>
    </li>
  </ol>
  <button v-if="hidden > 0" class="cb-more" @click="open = true">
    {{ t('dashboard.chart.showMore', { n: hidden }, hidden) }}
  </button>
  <button
    v-else-if="open && initial && capped.length > initial"
    class="cb-more"
    @click="open = false"
  >
    {{ t('dashboard.chart.showLess') }}
  </button>
</template>

<style scoped>
.cb {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.cb li {
  animation: cb-in 0.35s ease both;
  display: grid;
  grid-template-columns: 22px minmax(0, 1.4fr) minmax(120px, 1fr) 80px;
  white-space: nowrap;
  gap: 10px;
  align-items: center;
  font-size: 14px;
}

.cb-rank {
  color: #9ca3af;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.cb-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cb-label a {
  color: inherit;
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition:
    border-color 0.2s,
    color 0.2s;
}

.cb-label a:hover {
  color: #1d727c;
  border-bottom-color: currentcolor;
}

.cb-badge {
  margin-left: 8px;
  font-size: 11px;
  font-weight: 700;
  color: #1d727c;
  border: 1px solid #1d727c;
  border-radius: 50px;
  padding: 0 8px;
  text-transform: uppercase;
}

.cb-track {
  background: #f0fffb;
  border-radius: 999px;
  height: 8px;
  overflow: hidden;
}

.cb-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.cb-val {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  color: #000;
}

.cb-val small {
  font-weight: 400;
  color: #6b7280;
}

@media (width <= 640px) {
  .cb li {
    grid-template-columns: 22px 1fr 70px;
  }

  .cb-track {
    display: none;
  }
}

.cb-sub {
  display: block;
  font-size: 11px;
  font-weight: 400;
  color: #9ca3af;
}

.cb-more {
  margin-top: 12px;
  border: 0;
  background: none;
  padding: 4px 0;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #1d727c;
  cursor: pointer;
}

.cb-more::after {
  content: '›';
  margin-left: 5px;
  display: inline-block;
  transition: transform 0.2s;
}

.cb-more:hover::after {
  transform: translateX(3px);
}

@keyframes cb-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
</style>
