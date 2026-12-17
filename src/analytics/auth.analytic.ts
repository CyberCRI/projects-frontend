import analytics from '~/analytics'

// Acquisition / session funnel. No personal data: the user is identified by Mixpanel's distinct_id.
export default {
  /** "Login" analytic event (after Keycloak login, once identified) */
  login(): void {
    analytics.track('login', {})
  },
  /** "Logout" analytic event (sent before the analytics identity is reset) */
  logout(): void {
    // The page redirects to Keycloak right after: bypass the batch queue (flushed every 5 s) and use
    // sendBeacon so the request survives the navigation.
    analytics.track('logout', {}, { transport: 'sendBeacon', send_immediately: true })
  },
  /** "Sign up" analytic event (account created from an invitation link) */
  signup(): void {
    analytics.track('signup', { method: 'invitation' })
  },
  /** "Access request" analytic event (request to join the organization) */
  accessRequest(): void {
    analytics.track('access_request', {})
  },
  /**
   * "Terms accepted" analytic event
   * @param termsVersion accepted terms version, if known
   */
  termsAccepted(termsVersion?: number | null): void {
    analytics.track('terms_accepted', { terms_version: termsVersion ?? null })
  },
  /**
   * "Onboarding step" analytic event
   * @param step onboarding step name (e.g. 'complete_profile', 'take_tour')
   */
  onboardingStep(step: string): void {
    analytics.track('onboarding_step', { step })
  },
}
