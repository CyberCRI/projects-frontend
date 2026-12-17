import { describe, it, expect, beforeEach, vi } from 'vitest'
import Mixpanel from 'mixpanel-browser'
import analytics from '~/analytics'

// Events for groups, news, events, instructions, profile, mentorship, auth, app
const SECRET = /content|description|email|Lovelace|secret|message/i
const group = { id: 3, name: 'Group name', description: 'secret', members: [{ email: 'a@b.c' }] }

const last = () => {
  const calls = (Mixpanel.track as any).mock.calls
  const [event, payload] = calls[calls.length - 1]
  expect(JSON.stringify(payload)).not.toMatch(SECRET)
  return [event, payload]
}

describe('analytics area events', () => {
  beforeEach(() => vi.clearAllMocks())

  it('auth funnel events carry no personal data', () => {
    analytics.auth.login()
    expect(last()).toEqual(['login', {}])
    analytics.auth.logout()
    expect(last()).toEqual(['logout', {}])
    // sent right away with sendBeacon: the page redirects to Keycloak just after
    expect((Mixpanel.track as any).mock.lastCall[2]).toEqual({
      transport: 'sendBeacon',
      send_immediately: true,
    })
    analytics.auth.signup()
    expect(last()).toEqual(['signup', { method: 'invitation' }])
    analytics.auth.accessRequest()
    expect(last()).toEqual(['access_request', {}])
    analytics.auth.termsAccepted(4)
    expect(last()).toEqual(['terms_accepted', { terms_version: 4 }])
    analytics.auth.onboardingStep('complete_profile')
    expect(last()).toEqual(['onboarding_step', { step: 'complete_profile' }])
  })

  it.each([
    ['news', 'news'],
    ['event', 'event'],
    ['instruction', 'instruction'],
  ])('%s create/update/delete: id, title and parent group', (module, key) => {
    const obj = { id: 9, title: 'Title', content: 'secret', description: 'secret' }
    for (const action of ['create', 'update', 'delete']) {
      analytics[module][action](obj, group)
      expect(last()).toEqual([
        `${action}_${key}`,
        { [key]: { id: 9, title: 'Title' }, group: { id: 3, name: 'Group name' } },
      ])
    }
    analytics[module].create(obj)
    expect(last()[1]).toEqual({ [key]: { id: 9, title: 'Title' }, group: null })
  })

  it('group events: ids and group name only', () => {
    analytics.group.create(group)
    expect(last()).toEqual(['create_group', { group: { id: 3, name: 'Group name' } }])
    analytics.group.addMembers(group, [1, 2], 'members')
    expect(last()[1]).toEqual({
      group: { id: 3, name: 'Group name' },
      users: [1, 2],
      role: 'members',
    })
    analytics.group.removeProject(group, 'p1')
    expect(last()[1]).toEqual({ group: { id: 3, name: 'Group name' }, project: { id: 'p1' } })
    analytics.group.updateLocation(group, 'add')
    expect(last()[1]).toEqual({ group: { id: 3, name: 'Group name' }, action: 'add' })
  })

  it('profile events: section names, skill tags and resource titles only', () => {
    analytics.profile.update('bio')
    expect(last()).toEqual(['update_profile', { section: 'bio' }])
    analytics.profile.addSkill({
      id: 5,
      tag: { id: 8, title: 'Python', description: 'secret' },
      comment: 'secret',
    } as any)
    expect(last()).toEqual(['add_skill', { skill: { id: 5 }, tag: { id: 8, title: 'Python' } }])
    analytics.profile.resource('link', 'remove', {
      id: 2,
      title: 'My site',
      site_url: 'https://secret',
    } as any)
    expect(last()).toEqual(['remove_profile_link', { attachment: { id: 2, title: 'My site' } }])
  })

  it('mentorship: skill and mentor id, no message', () => {
    analytics.mentorship.ask({ id: 5, title: 'Python' }, 7)
    expect(last()).toEqual([
      'ask_mentorship',
      { skill: { id: 5, title: 'Python' }, mentor: { id: 7 } },
    ])
  })

  it('project share/pdf/review and support events', () => {
    const project = { id: 'p1', title: 'Project' }
    analytics.project.share(project, 'linkedin')
    expect(last()).toEqual(['share_project', { project, network: 'linkedin' }])
    analytics.project.exportPdf(project)
    expect(last()).toEqual(['export_project_pdf', { project }])
    analytics.project.deleteReview(project, 4)
    expect(last()).toEqual(['delete_review_project', { project, review_id: 4 }])
    analytics.footer.reportAbuse()
    expect(last()).toEqual(['report_abuse', {}])
    analytics.app.changeLanguage('fr', 'en')
    expect(last()).toEqual(['change_language', { locale: 'fr', previous: 'en' }])
  })

  it('leave_platform is sent right away with sendBeacon, except after an internal redirect', () => {
    analytics.app.leavePlatform({ page: 'Home', timeOnPage: 12_400, sessionDuration: 61_600 })
    expect(last()).toEqual([
      'leave_platform',
      { page: 'Home', time_on_page_s: 12, session_duration_s: 62 },
    ])
    expect((Mixpanel.track as any).mock.lastCall[2]).toEqual({
      transport: 'sendBeacon',
      send_immediately: true,
    })

    vi.clearAllMocks()
    analytics.app.ignoreNextLeave()
    analytics.app.leavePlatform({ page: 'Home', timeOnPage: 1000, sessionDuration: 1000 })
    expect(Mixpanel.track).not.toHaveBeenCalled()
    // only the next one is ignored
    analytics.app.leavePlatform({ page: 'Home', timeOnPage: 1000, sessionDuration: 1000 })
    expect(Mixpanel.track).toHaveBeenCalledTimes(1)
  })
})
