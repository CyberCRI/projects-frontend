<script setup lang="ts">
// Graphique mensuel en SVG (barres et/ou courbes), sans bibliothèque externe.
import { fmt, monthLabel } from './dashboardUtils'
import { computed, ref } from 'vue'

export interface Serie {
  name: string
  values: number[]
  type: 'bar' | 'line'
  color: string
  approx?: boolean
}
const props = defineProps<{ months: string[]; series: Serie[]; gaps?: number[]; height?: number }>()

const { t } = useNuxtI18n()

const W = 900,
  H = computed(() => props.height ?? 300),
  pad = { l: 40, r: 12, t: 16, b: 48 }
const n = computed(() => props.months.length)
// Graduations « rondes » : pas de 1, 2 ou 5 x 10^n, 4 à 6 graduations
const scale = computed(() => {
  const m = Math.max(1, ...props.series.flatMap((s) => s.values))
  const raw = m / 5,
    p = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw) ?? 10 * p
  const top = Math.ceil(m / step) * step
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) }
})
const max = computed(() => scale.value.top)
const ticks = computed(() => scale.value.ticks)
const bw = computed(() => (W - pad.l - pad.r) / Math.max(1, n.value))
const x = (i: number) => pad.l + bw.value * i + bw.value / 2
const y = (v: number) => H.value - pad.b - (v / max.value) * (H.value - pad.t - pad.b)
const bars = computed(() => props.series.filter((s) => s.type === 'bar'))
// Signature des données : change → les barres sont recréées et l'animation rejoue
const sig = computed(() => props.series.map((s) => s.values.join(',')).join('|'))
const lines = computed(() => props.series.filter((s) => s.type === 'line'))
const path = (vals: number[]) => {
  let d = ''
  let pen = false
  vals.forEach((v, i) => {
    if ((props.gaps ?? []).includes(i)) {
      pen = false
      return
    }
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)} `
    pen = true
  })
  return d
}
const showLabel = (i: number) => n.value <= 13 || i % 2 === 0 || i === n.value - 1
const hover = ref<number | null>(null)
</script>

<template>
  <div class="cm">
    <ul class="cm-legend">
      <li v-for="s in series" :key="s.name">
        <span :class="['sw', s.type]" :style="{ background: s.color }" />
        {{ s.name }}
      </li>
    </ul>
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" @mouseleave="hover = null">
      <g v-for="tick in ticks" :key="tick">
        <line :x1="pad.l" :x2="W - pad.r" :y1="y(tick)" :y2="y(tick)" stroke="#e6f2ef" />
        <text :x="pad.l - 6" :y="y(tick) + 4" text-anchor="end" class="cm-tick">
          {{ fmt(tick) }}
        </text>
      </g>
      <g v-for="g in gaps ?? []" :key="'g' + g">
        <rect
          :x="x(g) - bw / 2"
          :y="pad.t"
          :width="bw"
          :height="H - pad.t - pad.b"
          fill="#f0fffb"
        />
        <text :x="x(g)" :y="pad.t + 12" text-anchor="middle" class="cm-gap">
          {{ t('dashboard.chart.notMeasured') }}
        </text>
      </g>
      <g :key="sig">
        <g v-for="(s, k) in bars" :key="s.name">
          <rect
            v-for="(v, i) in s.values"
            :key="i"
            class="db-anim-y"
            :style="{ '--i': i }"
            :x="x(i) - (bw * 0.7) / 2 + (k * bw * 0.7) / bars.length"
            :width="Math.max(1, (bw * 0.7) / bars.length - 2)"
            :y="y(v)"
            :height="Math.max(0, H - pad.b - y(v))"
            :fill="s.color"
            rx="2"
          />
        </g>
        <path
          v-for="s in lines"
          :key="s.name"
          :d="path(s.values)"
          fill="none"
          :stroke="s.color"
          stroke-width="2.5"
          stroke-linejoin="round"
          stroke-linecap="round"
          class="db-anim-line"
          pathLength="1"
        />
      </g>
      <text
        v-for="(m, i) in months"
        v-show="showLabel(i)"
        :key="m"
        :x="x(i)"
        :y="H - pad.b + 14"
        :transform="`rotate(-45, ${x(i)}, ${H - pad.b + 14})`"
        text-anchor="end"
        class="cm-tick"
      >
        {{ monthLabel(m) }}
      </text>
      <rect
        v-for="(m, i) in months"
        :key="'h' + m"
        :x="x(i) - bw / 2"
        :y="pad.t"
        :width="bw"
        :height="H - pad.t - pad.b"
        fill="transparent"
        @mouseenter="hover = i"
      />
      <line
        v-if="hover !== null"
        :x1="x(hover)"
        :x2="x(hover)"
        :y1="pad.t"
        :y2="H - pad.b"
        stroke="#9CA3AF"
        stroke-dasharray="3 3"
      />
    </svg>
    <div v-if="hover !== null" class="cm-tip">
      <strong>{{ monthLabel(months[hover], true) }}</strong>
      <span v-if="(gaps ?? []).includes(hover)">· {{ t('dashboard.chart.notMeasured') }}</span>
      <template v-else>
        <span v-for="s in series" :key="s.name">
          · {{ s.name }} : {{ s.approx ? '≈ ' : '' }}{{ fmt(s.values[hover]) }}
        </span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.cm svg {
  width: 100%;
  height: auto;
  display: block;
}

.cm-tick {
  font-size: 11px;
  fill: #6b7280;
}

.cm-gap {
  font-size: 10px;
  fill: #9ca3af;
}

.cm-legend {
  list-style: none;
  display: flex;
  gap: 18px;
  padding: 0;
  margin: 0 0 6px;
  font-size: 13px;
  color: #6b7280;
  flex-wrap: wrap;
}

.cm-legend li {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sw {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  display: inline-block;
}

.sw.line {
  height: 3px;
  border-radius: 2px;
}

.cm-tip {
  font-size: 13px;
  color: #101010;
  min-height: 20px;
  margin-top: 4px;
}
</style>
