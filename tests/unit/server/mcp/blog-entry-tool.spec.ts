import registerBlogEntryTool from '~/mcp-server/projects/blog-entry-tool'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { inputRequired } from '@modelcontextprotocol/server'
import { resultFromTool } from '~/mcp-server/projects/base'

import { mockNuxtImport } from '@nuxt/test-utils/runtime'

// base.ts reads the runtime config at import time
mockNuxtImport('useRuntimeConfig', () => () => ({
  // `app` is read by nuxt itself when the test app starts
  app: { baseURL: '/', buildAssetsDir: '/_nuxt/', cdnURL: '' },
  public: { appApiOrgCode: 'test-org' },
  appMcpServerTrace: false,
  appMcpServerUrl: 'https://example.org/mcp',
}))

const { getProject, postBlogEntry } = vi.hoisted(() => ({
  getProject: vi.fn(),
  postBlogEntry: vi.fn(),
}))

vi.mock('shared-projects-frontend/apis', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getProject,
  postBlogEntry,
}))

const PROJECT = { id: 42, slug: 'my-project', title: 'My Project' }

// register the tool on a fake server and grab its handler
function getHandler() {
  let handler: (...args: any[]) => Promise<any>
  registerBlogEntryTool({
    registerTool: (_name: string, _config: unknown, cb: typeof handler) => {
      handler = cb
    },
  } as any)
  return handler!
}

const ctxWith = (opts: { token?: string | null; inputResponses?: unknown } = {}) => ({
  http: {
    req: {
      headers: new Headers(
        opts.token === null ? {} : { authorization: `Bearer ${opts.token ?? 'tok'}` }
      ),
    },
  },
  mcpReq: { inputResponses: opts.inputResponses },
})

const ARGS = {
  idOrSlug: 'my-project',
  title: 'Hello',
  content: '<p>Some <strong>text</strong></p>',
}

// a valid answer to the confirmation form
const ANSWER = { title: 'Hello', content: ARGS.content, date: '2026-01-15', publish: true }

const accepted = (overrides: Record<string, unknown> = {}) => ({
  confirm: { action: 'accept', content: { ...ANSWER, ...overrides } },
})

const UNSAFE_HTML = '<p onclick="x()">Hi</p><script>alert(1)</script>'

const formSchema = (result: any) => result.inputRequests.confirm.params.requestedSchema

describe('resultFromTool', () => {
  it('passes an inputRequired result through untouched', async () => {
    const required = inputRequired({
      inputRequests: {
        k: inputRequired.elicit({
          message: 'm',
          requestedSchema: { type: 'object', properties: {} },
        }),
      },
    })
    const result = await resultFromTool(() => required)({}, ctxWith() as any)
    expect(result).toBe(required)
  })

  it('still stringifies a normal output', async () => {
    const result = await resultFromTool(() => ({ a: 1 }))({}, ctxWith() as any)
    expect(result.content).toEqual([{ type: 'text', text: '{"a":1}' }])
  })
})

describe('create-blog-entry tool', () => {
  beforeEach(() => {
    getProject.mockReset().mockResolvedValue(PROJECT)
    postBlogEntry.mockReset().mockResolvedValue({ id: 7, title: 'Hello', content: '<p>x</p>' })
  })

  it('fails without a token', async () => {
    const result = await getHandler()(ARGS, ctxWith({ token: null }))
    expect(result.isError).toBe(true)
    expect(getProject).not.toHaveBeenCalled()
  })

  it('fails (no elicitation) when the project does not exist', async () => {
    getProject.mockRejectedValue(Object.assign(new Error('Not found'), { statusCode: 404 }))
    const result = await getHandler()(ARGS, ctxWith())
    expect(result.isError).toBe(true)
    expect(result.content[0].text).toContain('404')
    expect(postBlogEntry).not.toHaveBeenCalled()
  })

  it('rejects a content without visible text', async () => {
    const result = await getHandler()({ ...ARGS, content: '<p>&nbsp;</p><p></p>' }, ctxWith())
    expect(result.isError).toBe(true)
    expect(postBlogEntry).not.toHaveBeenCalled()
  })

  it('asks the user to confirm, showing the project, and does not post yet', async () => {
    const result = await getHandler()(ARGS, ctxWith())
    expect(result.isError).toBeUndefined()
    const request = JSON.stringify(result)
    expect(request).toContain('My Project')
    expect(request).toContain('my-project')
    const schema = formSchema(result)
    expect(schema.properties.title.default).toBe(ARGS.title)
    expect(schema.properties.content.default).toBe(ARGS.content)
    expect(schema.required).toEqual(['title', 'content', 'date', 'publish'])
    expect(postBlogEntry).not.toHaveBeenCalled()
  })

  it('posts as the user once confirmed, with the values edited by the user', async () => {
    const content = '<p>Edited content</p>'
    const result = await getHandler()(
      ARGS,
      ctxWith({ inputResponses: accepted({ title: 'Edited title', content }) })
    )
    expect(postBlogEntry).toHaveBeenCalledTimes(1)
    const [projectId, body, options] = postBlogEntry.mock.calls[0]
    expect(projectId).toBe(42)
    expect(options.headers.Authorization).toBe('Bearer tok')
    expect(body).toMatchObject({
      title: 'Edited title',
      content,
      created_at: '2026-01-15T12:00:00.000Z',
      images_ids: [],
    })
    expect(JSON.parse(result.content[0].text)).toMatchObject({
      status: 'published',
      id: 7,
      link_url: 'https://example.org/projects/my-project/blogs',
    })
  })

  it.each([
    ['declined', { confirm: { action: 'decline' } }],
    ['cancelled', { confirm: { action: 'cancel' } }],
    ['publish unchecked', accepted({ publish: false })],
  ])('does not post when %s', async (_label, inputResponses) => {
    const result = await getHandler()(ARGS, ctxWith({ inputResponses }))
    expect(postBlogEntry).not.toHaveBeenCalled()
    expect(JSON.parse(result.content[0].text).status).toBe('cancelled')
  })

  it.each([
    ['empty title', { title: '  ' }],
    ['emptied content', { content: '<p></p>' }],
    ['missing date', { date: undefined }],
  ])('asks again when the answer is accepted but invalid (%s)', async (_label, overrides) => {
    const result = await getHandler()(ARGS, ctxWith({ inputResponses: accepted(overrides) }))
    expect(formSchema(result).required).toEqual(['title', 'content', 'date', 'publish'])
    expect(postBlogEntry).not.toHaveBeenCalled()
  })

  it('surfaces a backend refusal (403)', async () => {
    postBlogEntry.mockRejectedValue(Object.assign(new Error('Forbidden'), { statusCode: 403 }))
    const result = await getHandler()(ARGS, ctxWith({ inputResponses: accepted() }))
    expect(result.isError).toBe(true)
    expect(result.content[0].text).toContain('403')
  })

  it('removes active content from the html proposed to the user', async () => {
    const result = await getHandler()({ ...ARGS, content: UNSAFE_HTML }, ctxWith())
    expect(formSchema(result).properties.content.default).toBe('<p>Hi</p>')
  })

  it('removes active content from the html sent back by the user', async () => {
    await getHandler()(ARGS, ctxWith({ inputResponses: accepted({ content: UNSAFE_HTML }) }))
    expect(postBlogEntry.mock.calls[0][1].content).toBe('<p>Hi</p>')
  })
})
