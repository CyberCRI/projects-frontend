import type { TemplateModel } from 'shared-projects-frontend/models'
import { getUserToken, mcpOptions, resultFromTool } from './base'
import type { McpServer } from '@modelcontextprotocol/server'
import { getProject } from 'shared-projects-frontend/apis'
import { FETCH_PROJECT_SLUG_OR_ID } from './project-tool'
import { htmlToText } from './utils'
import { z } from 'zod'

/**
 * Blog entry template of a project, server side.
 *
 * Same logic as `getTemplateType('blogs', template)` from `functs/tabs`, which can't be imported
 * here: it pulls client only code (tiptap, vuelidate, nuxt composables) and its emptiness check
 * (`textIsEmpty`) needs the DOM, so it considers everything empty on the server.
 */
export const getBlogEntryTemplate = (template?: TemplateModel | null) => {
  const empty = { title_item: '', content_item: '' }
  const tab = template?.tabs?.find((tab) => tab.type === 'blogs')
  if (!template || !tab) {
    return empty
  }
  // first not empty text, the tab template wins over the default one of the project template
  const firstNotEmpty = (...texts: (string | null | undefined)[]) =>
    texts.find((text) => text && htmlToText(text)) || ''
  return {
    title_item: firstNotEmpty(tab.title_item, template.blogentry_title),
    content_item: firstNotEmpty(tab.content_item, template.blogentry_content),
  }
}

export default (server: McpServer) => {
  server.registerTool(
    'get-blog-entry-template',
    {
      title: 'Get a project blog entry template',
      description: [
        'When planing creation of a blog entry for a project get the template it should follow. Call this before "create-blog-entry".',
        'The target project is required and is chosen by you, not by the user.',
        FETCH_PROJECT_SLUG_OR_ID,
        'Requires an authenticated user who can edit the project.',
        'Once you fetched the template, use it as guide to compose the blog entry.',
      ].join(' '),
      inputSchema: z.object({
        // required: the project is always decided by the LLM, never left empty
        idOrSlug: z
          .union([z.string().min(1), z.number()])
          .describe(
            'The id or slug of the project the blog entry is published in. Determined by you from the conversation or the search tool, never ask the user to type it.'
          ),
      }),
    },
    resultFromTool(async ({ idOrSlug }, ctx) => {
      if (!getUserToken(ctx)) {
        throw new Error('Authentication required: you must be logged in to create a blog entry')
      }
      const opts = mcpOptions(ctx)

      const project = await getProject(String(idOrSlug), opts)

      const template = getBlogEntryTemplate(project.template)

      // return project to enrich context
      // TODO: check if it worth the token cost
      return {
        template,
        project,
      }
    })
  )
}
