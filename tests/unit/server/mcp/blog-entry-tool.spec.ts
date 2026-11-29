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
}))

const { getProject, clientAPI } = vi.hoisted(() => ({
  getProject: vi.fn(),
  clientAPI: vi.fn(),
}))

vi.mock('shared-projects-frontend/apis', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getProject,
  clientAPI,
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

const accepted = (content: Record<string, unknown>) => ({
  confirm: { action: 'accept', content },
})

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
    clientAPI.mockReset().mockResolvedValue({ id: 7, title: 'Hello', content: '<p>x</p>' })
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
    expect(clientAPI).not.toHaveBeenCalled()
  })

  it('rejects a content without visible text', async () => {
    const result = await getHandler()({ ...ARGS, content: '<p>&nbsp;</p><p></p>' }, ctxWith())
    expect(result.isError).toBe(true)
    expect(clientAPI).not.toHaveBeenCalled()
  })

  it('asks the user to confirm, showing the project, and does not post yet', async () => {
    const result = await getHandler()(ARGS, ctxWith())
    expect(result.isError).toBeUndefined()
    const request = JSON.stringify(result)
    expect(request).toContain('My Project')
    expect(request).toContain('my-project')
    expect(request).toContain('Some text')
    expect(request).toContain('"required":["title","publish"]')
    expect(clientAPI).not.toHaveBeenCalled()
  })

  it('posts as the user once confirmed, with the title edited by the user', async () => {
    const result = await getHandler()(
      ARGS,
      ctxWith({ inputResponses: accepted({ title: 'Edited title', publish: true }) })
    )
    expect(clientAPI).toHaveBeenCalledTimes(1)
    const [url, options] = clientAPI.mock.calls[0]
    expect(url).toBe('project/42/blog-entry/')
    expect(options.method).toBe('POST')
    expect(options.headers.Authorization).toBe('Bearer tok')
    expect(options.body).toMatchObject({
      title: 'Edited title',
      content: ARGS.content,
      images_ids: [],
    })
    expect(JSON.parse(result.content[0].text)).toMatchObject({ status: 'published', id: 7 })
  })

  it.each([
    ['declined', { confirm: { action: 'decline' } }],
    ['cancelled', { confirm: { action: 'cancel' } }],
    ['publish unchecked', accepted({ title: 'Hello', publish: false })],
  ])('does not post when %s', async (_label, inputResponses) => {
    const result = await getHandler()(ARGS, ctxWith({ inputResponses }))
    expect(clientAPI).not.toHaveBeenCalled()
    expect(JSON.parse(result.content[0].text).status).toBe('cancelled')
  })

  it('asks again when the answer is accepted but invalid (empty title)', async () => {
    const result = await getHandler()(
      ARGS,
      ctxWith({ inputResponses: accepted({ title: '  ', publish: true }) })
    )
    expect(JSON.stringify(result)).toContain('"required":["title","publish"]')
    expect(clientAPI).not.toHaveBeenCalled()
  })

  it('surfaces a backend refusal (403)', async () => {
    clientAPI.mockRejectedValue(Object.assign(new Error('Forbidden'), { statusCode: 403 }))
    const result = await getHandler()(
      ARGS,
      ctxWith({ inputResponses: accepted({ title: 'Hello', publish: true }) })
    )
    expect(result.isError).toBe(true)
    expect(result.content[0].text).toContain('403')
  })

  it('removes active content from the html', async () => {
    await getHandler()(
      { ...ARGS, content: '<p onclick="x()">Hi</p><script>alert(1)</script>' },
      ctxWith({ inputResponses: accepted({ title: 'Hello', publish: true }) })
    )
    const html = clientAPI.mock.calls[0][1].body.content
    expect(html).not.toContain('script')
    expect(html).not.toContain('onclick')
    expect(html).toContain('Hi')
  })
})
