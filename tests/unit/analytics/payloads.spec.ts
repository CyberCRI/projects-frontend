import { describe, it, expect, beforeEach, vi } from 'vitest'
import Mixpanel from 'mixpanel-browser'
import analytics from '~/analytics'

// Full models carrying content and personal data that must never reach Mixpanel
const author = { id: 7, given_name: 'Ada', family_name: 'Lovelace', email: 'ada@example.org' }
const project = { id: 'p1', title: 'Project title' }
const SECRET = /content|description|email|Lovelace|lat|lng|url|file|author|secret/i

const lastTrack = () => {
  const calls = (Mixpanel.track as any).mock.calls
  return calls[calls.length - 1]
}

const expectClean = (payload: unknown) => {
  expect(JSON.stringify(payload)).not.toMatch(SECRET)
}

describe('analytics payloads', () => {
  beforeEach(() => vi.clearAllMocks())

  it('comment: ids, reply and parent project only', () => {
    analytics.comment.comment({
      project,
      comment: { id: 3, content: 'secret text', author, reply_on: 2 } as any,
    })
    const [event, payload] = lastTrack()
    expect(event).toBe('comment_project')
    expect(payload).toEqual({ project, comment: { id: 3, reply_on: 2 } })
    expectClean(payload)
  })

  it('project message: ids and parent project only', () => {
    analytics.projectMessage.projectMessage({
      project,
      projectMessage: { id: 4, content: 'secret text', author } as any,
    })
    expect(lastTrack()[1]).toEqual({ project, projectMessage: { id: 4, reply_on: null } })
  })

  it.each([
    ['blog', () => analytics.blog.addBlog, 'blogEntry'],
    ['announcement', () => analytics.announcement.addAnnouncement, 'announcement'],
    ['goal', () => analytics.goal.addGoalProject, 'goal'],
    ['attachment file', () => analytics.attachmentFile.addAttachment, 'attachment'],
    ['attachment link', () => analytics.attachmentLink.addAttachment, 'attachment'],
  ])('%s: id, title and parent project only', (_name, getFn, key) => {
    const fn = getFn() as (arg: any) => void
    fn({
      project,
      [key]: {
        id: 5,
        title: 'Object title',
        content: 'secret text',
        description: 'secret text',
        file: 'https://secret',
        site_url: 'https://secret',
        author,
      },
    })
    const payload = lastTrack()[1]
    expect(payload).toEqual({ project, [key]: { id: 5, title: 'Object title' } })
    expectClean(payload)
  })

  it('linked project: link id, project and target id/title only', () => {
    analytics.linkedProject.addLinkedProject({
      id: 9,
      project: { ...project, description: 'secret', members: [author] },
      target: { id: 'p2', title: 'Target', description: 'secret' },
    } as any)
    const payload = lastTrack()[1]
    expect(payload).toEqual({
      id: 9,
      project,
      target: { id: 'p2', title: 'Target' },
    })
    expectClean(payload)
  })

  it('location: id, title, type and parent project only', () => {
    analytics.location.addLocationMapPoint({
      project,
      location: {
        id: 1,
        title: 'Office',
        type: 'team',
        description: 'secret',
        lat: 48.8,
        lng: 2.3,
      } as any,
    })
    const [event, payload] = lastTrack()
    expect(event).toBe('add_team_point')
    expect(payload).toEqual({ project, location: { id: 1, title: 'Office', type: 'team' } })
    expectClean(payload)
  })

  it('chatbot: metadata only', () => {
    analytics.chatbot.send({ conversationId: 'c1', length: 12 })
    expect(lastTrack()[1]).toEqual({ conversationId: 'c1', length: 12 })
    analytics.chatbot.receive({ conversationId: 'c1', length: 40 })
    expect(lastTrack()[1]).toEqual({ conversationId: 'c1', length: 40 })
    analytics.chatbot.error(new Error('boom'))
    expect(lastTrack()[1]).toEqual({ error: 'boom' })
  })
})
