import type { CallToolResult, ServerContext } from '@modelcontextprotocol/server'
import type { ClientAPIOptions } from 'shared-projects-frontend/apis'
import { traceMcp } from '@/server/projects-agent/tracers/trace-mcp'
import { isInputRequiredResult } from '@modelcontextprotocol/server'

const runtimeConfig = useRuntimeConfig()
export const orgCode = runtimeConfig.public.appApiOrgCode

export function getUserToken(ctx: ServerContext) {
  const token = (ctx?.http?.req?.headers.get('authorization') || '').replace('Bearer ', '')
  if (token) {
    traceMcp('MCP tool user token has token ', token.substring(0, 6) + '...')
    return token
  }
  traceMcp('MCP tool user has no token')
  return null
}

export function mcpOptions(ctx: ServerContext): ClientAPIOptions {
  const accessToken = getUserToken(ctx)
  if (!accessToken) {
    return {}
  }
  return {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  }
}

/**
 * auto contruct tool result from callback
 *
 * @async
 * @function
 * @name resultFromTool
 * @kind variable
 * @exports
 */
export const resultFromTool = <Args, Output>(
  callback: (args: Args, ctx: ServerContext) => Output | Promise<Output>
) => {
  return async (...params: [Args, ServerContext] | [ServerContext]): Promise<CallToolResult> => {
    // tools registered without an inputSchema are called with (ctx) only
    const [args, ctx] = (params.length === 1 ? [undefined, params[0]] : params) as [
      Args,
      ServerContext,
    ]
    let output: Output
    try {
      output = await callback(args, ctx)
    } catch (error: any) {
      console.error('Error fetching search results:', error)
      // surface the failure instead of returning "null", which looks like an empty result
      const status = error?.statusCode ?? error?.status ?? error?.response?.status
      const detail = error?.statusMessage ?? error?.message ?? 'Unknown error'
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Tool call failed${status ? ` (HTTP ${status})` : ''}: ${detail}`,
          },
        ],
      }
    }

    // multi-round-trip tools (elicitation) return `inputRequired(...)`:
    // it must reach the SDK untouched, not be stringified into a text result
    if (isInputRequiredResult(output)) {
      return output as unknown as CallToolResult
    }

    return {
      content: [{ type: 'text', text: JSON.stringify(output) }],
      // TODO: reconsider this 'structuredContent' option
      // format issue - too long to fix for now, so just removed it
      // (some need {results: ...}) some dont)
      // anyway it desnt sem reallu useful for us and consume more token
      // structuredContent: output,
    }
  }
}
