// Fonctions partagées par les composants du tableau de bord.
import type { DashboardData, Pair } from '~/server/utils/dashboard/types'

export type Period = 'all' | '12m' | 'ytd'
export interface ViewState {
  excl: boolean
  period: Period
  groupLevel: 'direct' | 'level1'
}

export const fmt = (n: number) => {
  const { locale } = useNuxtI18n()
  const fr = new Intl.NumberFormat(locale.value)
  return fr.format(Math.round(n))
}

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

/** Valeur selon le bouton inclure/exclure. */
export const pick = (p: Pair, s: ViewState) => (s.excl ? p.excl : p.all)

/** Estimation corrigée du taux de couverture (indicateurs « membres connectés »).
 *  Avec un indice de mois : facteur de l'année de ce mois ; sans : facteur moyen de la période d'ouverture. */
export const est = (v: number, d: DashboardData, monthIndex?: number) =>
  Math.round(
    v *
      ((monthIndex !== undefined
        ? d.meta.coverage.factorByMonth?.[monthIndex]
        : d.meta.coverage.factor) || 1)
  )

/** Indices des mois retenus par la période choisie. */
export function monthIndexes(d: DashboardData, period: Period): number[] {
  const m = d.meta.months
  const all = m.map((_, i) => i)
  if (period === '12m') return all.slice(-12)
  if (period === 'ytd') {
    const y = m[m.length - 1].slice(0, 4)
    return all.filter((i) => m[i].startsWith(y))
  }
  return all
}

export const monthLabel = (ym: string, withYear = false) => {
  const { t } = useNuxtI18n()
  const [y, m] = ym.split(/\D+/)
  const l = t(`dashboard.months.${parseInt(m, 10)}`)
  return withYear || m === '01' ? `${l} ${y.slice(2)}` : l
}
