import registerBlogEntryTemplateTool from './projects/blog-entry-template-tool'
import registerOrganizationTool from './projects/organization-tool'
import registerBlogEntryPrompt from './prompts/blog-entry-prompt'
import registerInstructionTool from './projects/instruction-tool'
import registerResearcherTool from './projects/researcher-tool'
import registerBlogEntryTool from './projects/blog-entry-tool'
import registerStructureTool from './projects/structure-tool'
import registerSorbobotTool from './sorbobot/sorbobot-tool'
import registerProjectTool from './projects/project-tool'
import { McpServer } from '@modelcontextprotocol/server'
import registerSearchTool from './projects/search-tool'
import registerEventTool from './projects/event-tool'
import registerPeopleTool from './projects/user-tool'
import registerNewsTool from './projects/news-tool'
import registerSdgTool from './projects/sdg-tool'

// TODO people group member and project
// TODO org files
// TODO pagination of search results
// TODO output schemas

function createMCPServer() {
  // Create an MCP server
  const server = new McpServer(
    {
      name: 'lpi-projects-mcp',
      version: '1.0.0',
    },
    {
      // The tools and prompts never change at runtime. Advertising `listChanged` (the SDK default)
      // makes clients open a long-lived `subscriptions/listen` stream, which times out
      // behind a buffering proxy.
      capabilities: {
        tools: { listChanged: false },
        prompts: { listChanged: false },
      },
    }
  )

  // console.log(
  //   'Sorbobot config',
  //   'sorbobotApiUrl',
  //   !!sorbobotApiUrl,
  //   'sorbobotApiToken',
  //   !!sorbobotApiToken
  // )

  // registerLoginTool(server)

  registerSorbobotTool(server)

  registerSearchTool(server)

  registerSdgTool(server)

  registerProjectTool(server)

  registerPeopleTool(server)

  registerResearcherTool(server)

  registerStructureTool(server)

  registerOrganizationTool(server)

  registerNewsTool(server)

  registerInstructionTool(server)

  registerEventTool(server)

  registerBlogEntryTool(server)

  registerBlogEntryTemplateTool(server)

  // prompts (user-invoked guides, not tools)
  registerBlogEntryPrompt(server)

  return server
}

export default createMCPServer
