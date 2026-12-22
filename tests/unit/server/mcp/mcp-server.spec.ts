import { createMcpHandler } from '@modelcontextprotocol/server'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { describe, it, expect } from 'vitest'
import createMCPServer from '~/mcp-server'

// base.ts reads the runtime config at import time
mockNuxtImport('useRuntimeConfig', () => () => ({
  // `app` is read by nuxt itself when the test app starts
  app: { baseURL: '/', buildAssetsDir: '/_nuxt/', cdnURL: '' },
  public: { appApiOrgCode: 'test-org' },
  appMcpServerTrace: false,
  appMcpServerUrl: 'https://example.org/mcp',
}))

const PROTOCOL_VERSION = '2026-07-28'

describe('MCP server', () => {
  // otherwise clients open a `subscriptions/listen` stream, which hangs behind a buffering proxy
  it('does not advertise list changes', async () => {
    const response = await createMcpHandler(createMCPServer).fetch(
      new Request('https://example.org/mcp', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': PROTOCOL_VERSION,
          'mcp-method': 'server/discover',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'server/discover',
          params: {
            _meta: {
              'io.modelcontextprotocol/protocolVersion': PROTOCOL_VERSION,
              'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1.0.0' },
              'io.modelcontextprotocol/clientCapabilities': {},
            },
          },
        }),
      })
    )

    expect(response.status).toBe(200)
    const { result } = await response.json()
    expect(result.capabilities.tools).toEqual({ listChanged: false })
    expect(result.capabilities.prompts).toEqual({ listChanged: false })
  })
})
