import { acceptedContent, inputRequired, inputResponse } from '@modelcontextprotocol/server'
import type { BlogEntryForm /*, BlogEntryModel */ } from 'shared-projects-frontend/models'
import { /* clientAPI,*/ getProject, postBlogEntry } from 'shared-projects-frontend/apis'
import { FETCH_PROJECT_SLUG_OR_ID, mapBlogEntry } from './project-tool'
import { getUserToken, mcpOptions, resultFromTool } from './base'
import type { McpServer } from '@modelcontextprotocol/server'
import { htmlToText } from './utils'
import { z } from 'zod'

const TITLE_MAX_LENGTH = 200

const todayDate = () => new Date().toISOString().substring(0, 10)

/**
 * Light cleanup of the LLM html: the editor (TipTap) drops unknown nodes anyway when the entry
 * is displayed, this just avoids storing active content.
 */
const cleanHtml = (html: string) =>
  html
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '')
    .trim()

// what the user answers in the confirmation form
const confirmationSchema = z.object({
  title: z.string().trim().min(1).max(TITLE_MAX_LENGTH),
  // an emptied editor is an invalid answer: the form is asked again
  content: z.string().refine((content) => !!htmlToText(cleanHtml(content))),
  date: z.iso.date(),
  publish: z.boolean(),
})

export default (server: McpServer) => {
  server.registerTool(
    'create-blog-entry',
    {
      title: 'Create a project blog entry',
      description: [
        'Publish a new blog entry (news post) in a project.',
        'Call "get-blog-entry-template" first to follow the template of the project (the "write-blog-entry" prompt describes the full workflow).',
        'The user is asked to review and confirm the entry (and can edit its title, content and date) before it is published, so do NOT ask for a confirmation in the chat first: just call this tool once you have drafted the entry.',
        'The target project is required and is chosen by you, not by the user.',
        FETCH_PROJECT_SLUG_OR_ID,
        'Requires an authenticated user who can edit the project.',
        'Write the title and content in the language of the conversation (or of the project).',
        'The content is HTML, using only simple tags: p, h2, h3, ul, ol, li, strong, em, a, blockquote, br. Images are not supported.',
        'Once the blog entry is successfuly created, display the link (link url field in the payload) as a markdown link with the blog tile',
      ].join(' '),
      inputSchema: z.object({
        // required: the project is always decided by the LLM, never left empty
        idOrSlug: z
          .union([z.string().min(1), z.number()])
          .describe(
            'The id or slug of the project the blog entry is published in. Determined by you from the conversation or the search tool, never ask the user to type it.'
          ),
        title: z.string().min(1).max(TITLE_MAX_LENGTH).describe('The title of the blog entry'),
        content: z.string().min(1).describe('The content of the blog entry, as simple HTML'),
        date: z.iso
          .date()
          .optional()
          .describe(
            'The date of the blog entry (YYYY-MM-DD). Defaults to today: only set it if the user gave a date. The user can still change it when confirming.'
          ),
      }),
    },
    resultFromTool(async ({ idOrSlug, title, content, date }, ctx) => {
      if (!getUserToken(ctx)) {
        throw new Error('Authentication required: you must be logged in to create a blog entry')
      }
      const opts = mcpOptions(ctx)

      // The handler is run again from the start once the user has answered:
      // nothing before the final POST may have side effects.

      // Check the project first: a wrong / invented project is rejected
      // before the user is asked anything.
      const project = await getProject(String(idOrSlug), opts)

      const html = cleanHtml(content)
      const text = htmlToText(html)
      if (!title.trim()) throw new Error('The title of the blog entry is empty')
      if (!text) throw new Error('The content of the blog entry is empty')

      const answer = acceptedContent(ctx.mcpReq.inputResponses, 'confirm', confirmationSchema)

      if (!answer) {
        // declined / cancelled by the user (an accepted but invalid answer asks again)
        const view = inputResponse(ctx.mcpReq.inputResponses, 'confirm')
        if (view.kind === 'elicit' && view.action !== 'accept') {
          return { status: 'cancelled', message: 'The user chose not to publish the blog entry.' }
        }
        // ask the user to review: the project (not editable, chosen by the LLM) is
        // in the message, the title, content and date are editable
        return inputRequired({
          inputRequests: {
            confirm: inputRequired.elicit({
              message: `Publish this blog entry in the project "${project.title}" (${project.slug ?? project.id})?`,
              requestedSchema: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    title: 'Title',
                    default: title.trim(),
                    minLength: 1,
                    maxLength: TITLE_MAX_LENGTH,
                  },
                  content: {
                    type: 'string',
                    title: 'Content',
                    default: html,
                  },
                  date: {
                    type: 'string',
                    format: 'date',
                    title: 'Date',
                    default: date ?? todayDate(),
                  },
                  publish: {
                    type: 'boolean',
                    title: 'Publish this blog entry',
                    default: true,
                  },
                },
                required: ['title', 'content', 'date', 'publish'],
                // custom widget for the form: rich text editor for the (html) content
                'x-widgets': { content: 'html' },
              },
            }),
          },
        })
      }

      if (!answer.publish) {
        return { status: 'cancelled', message: 'The user chose not to publish the blog entry.' }
      }

      // `postBlogEntry` (shared-projects-frontend) has no `config` parameter, so it can not carry
      // the token of the current user, and the global client options are shared between all the
      // concurrent MCP requests: call the same endpoint with `clientAPI` and the user token.
      const body: BlogEntryForm = {
        project_id: project.id,
        title: answer.title,
        // the user may have edited the content: sanitize what comes back from the form
        content: cleanHtml(answer.content),
        // noon UTC: the day does not change whatever the timezone
        created_at: `${answer.date}T12:00:00.000Z`,
        images_ids: [],
      }
      const entry = await postBlogEntry(project.id, body, opts)

      // TODO: make a composable and special purpose env (without /mcp)
      // and use it to absolutize all url from mcp tools
      function absoluteUrl(path) {
        const baseUrl = useRuntimeConfig()
          .appMcpServerUrl.replace(/\/$/, '')
          .replace(/\/mcp$/, '')
        return baseUrl + '/' + path.replace(/^\//, '')
      }

      return {
        status: 'published',
        project: { id: project.id, slug: project.slug, title: project.title },
        link_url: project.slug ? absoluteUrl(`/projects/${project.slug}/blogs`) : undefined,
        ...mapBlogEntry(entry),
      }
    })
  )
}
