import analytics from '~/analytics'

export interface LeavePlatformAnalytic {
  /** route name (never the URL or query) */
  page: string | null
  /** ms spent on the current page */
  timeOnPage: number
  /** ms since the app was loaded in this tab */
  sessionDuration: number
}

// Set right before our own full-page redirects (Keycloak login / logout), which are not "leaving"
let ignoreLeave = false

export default {
  /**
   * "Change language" analytic event
   * @param locale new locale
   * @param previous previous locale
   */
  changeLanguage(locale: string, previous?: string | null): void {
    analytics.track('change_language', { locale, previous: previous ?? null })
  },
  /**
   * "Leave platform" analytic event: the page is unloaded (other website, reload, tab or browser closed).
   * Sent right away with sendBeacon so it survives the unload.
   */
  leavePlatform({ page, timeOnPage, sessionDuration }: LeavePlatformAnalytic): void {
    if (ignoreLeave) {
      ignoreLeave = false
      return
    }
    analytics.track(
      'leave_platform',
      {
        page: page ?? null,
        time_on_page_s: Math.max(0, Math.round(timeOnPage / 1000)),
        session_duration_s: Math.max(0, Math.round(sessionDuration / 1000)),
      },
      { transport: 'sendBeacon', send_immediately: true }
    )
  },
  /** Don't send the next "leave platform" event (call before an internal full-page redirect) */
  ignoreNextLeave(): void {
    ignoreLeave = true
  },
}
