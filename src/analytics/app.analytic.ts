import analytics from '~/analytics'

export default {
  /**
   * "Change language" analytic event
   * @param locale new locale
   * @param previous previous locale
   */
  changeLanguage(locale: string, previous?: string | null): void {
    analytics.track('change_language', { locale, previous: previous ?? null })
  },
}
