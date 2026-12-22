import analytics from '~/analytics'

// Support / moderation actions. No report content is sent.
export default {
  /**
   * " Send bug report" analytic event
   */
  sendBugReport(): void {
    analytics.track('send_bug_report', {})
  },
  /**
   * "Report abuse" analytic event
   */
  reportAbuse(): void {
    analytics.track('report_abuse', {})
  },
  /**
   * "Contact us" analytic event
   */
  contactUs(): void {
    analytics.track('contact_us', {})
  },
}
