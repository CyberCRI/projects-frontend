import analytics from '~/analytics'

// Track users leaving the platform: other website, reload, tab or browser closed.
// `pagehide` fires on page unload only (not on tab switch, nor on in-app route changes).
export default defineNuxtPlugin(() => {
  const router = useRouter()
  let sessionStart = Date.now()
  let pageStart = sessionStart
  let pageName: string | null = null
  let sent = false

  router?.afterEach((to) => {
    pageName = to.name ? String(to.name) : null
    pageStart = Date.now()
  })

  window.addEventListener('pagehide', () => {
    if (sent) return
    sent = true
    const now = Date.now()
    analytics.app.leavePlatform({
      page: pageName,
      timeOnPage: now - pageStart,
      sessionDuration: now - sessionStart,
    })
  })

  // back from the back/forward cache: the page is alive again
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return
    sent = false
    sessionStart = Date.now()
    pageStart = sessionStart
  })
})
