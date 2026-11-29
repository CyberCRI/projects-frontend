import { acceptedContent, inputRequired, inputResponse } from '@modelcontextprotocol/server'
import type { BlogEntryForm /*, BlogEntryModel */ } from 'shared-projects-frontend/models'
import { /* clientAPI,*/ getProject, postBlogEntry } from 'shared-projects-frontend/apis'
import { FETCH_PROJECT_SLUG_OR_ID, mapBlogEntry } from './project-tool'
import { getUserToken, mcpOptions, resultFromTool } from './base'
import type { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'

const TITLE_MAX_LENGTH = 200
const PREVIEW_MAX_LENGTH = 500

// what the user answers in the confirmation form
const confirmationSchema = z.object({
  title: z.string().trim().min(1).max(TITLE_MAX_LENGTH),
  publish: z.boolean(),
})

/**
 * Plain text of an html string, server side
 * (`html2Text` / `textIsEmpty` from `functs/tiptap` need the DOM and return '' on the server)
 */
const htmlToText = (html: string) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()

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

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.substring(0, max).trimEnd()}…` : text

export default (server: McpServer) => {
  server.registerTool(
    'create-blog-entry',
    {
      title: 'Create a project blog entry',
      description: [
        'Publish a new blog entry (news post) in a project.',
        'The user is asked to review and confirm the entry (and can fix its title) before it is published, so do NOT ask for a confirmation in the chat first: just call this tool once you have drafted the entry.',
        'The target project is required and is chosen by you, not by the user.',
        FETCH_PROJECT_SLUG_OR_ID,
        'Requires an authenticated user who can edit the project.',
        'Write the title and content in the language of the conversation (or of the project).',
        'The content is HTML, using only simple tags: p, h2, h3, ul, ol, li, strong, em, a, blockquote, br. Images are not supported.',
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
      }),
    },
    resultFromTool(async ({ idOrSlug, title, content }, ctx) => {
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
        // in the message, the title is editable
        return inputRequired({
          inputRequests: {
            confirm: inputRequired.elicit({
              message: [
                `Publish this blog entry in the project "${project.title}" (${project.slug ?? project.id})?`,
                '',
                truncate(text, PREVIEW_MAX_LENGTH),
              ].join('\n'),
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
                  publish: {
                    type: 'boolean',
                    title: 'Publish this blog entry',
                    default: true,
                  },
                },
                required: ['title', 'publish'],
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
        content: html,
        created_at: new Date().toISOString(),
        images_ids: [],
      }
      const entry = await postBlogEntry(project.id, body, opts)

      return {
        status: 'published',
        project: { id: project.id, slug: project.slug, title: project.title },
        link_url: project.slug ? `/projects/${project.slug}/` : undefined,
        ...mapBlogEntry(entry),
      }
    })
  )
}
