// import { StateSchema, ReducedValue /*, MemorySaver */ } from '@langchain/langgraph'
import {
  statusKey,
  thinkingEvent,
  toolChunkToStatusEvent,
  type StatusEvent,
} from '@/server/projects-agent/utils/status-event'
import { clearThread, expireThreadLater } from '@/server/projects-agent/memory/checkpointer'
import createConversationPersistenceHandler from '@/server/projects-agent/memory/factory'
import { traceAgentMemory } from '@/server/projects-agent/tracers/trace-agent-memory'
import checkAdminRights, { getUser } from '@/server/utils/check-admin-rights.js'
// import useCheckpointerDb from '@/server/utils/checkpointer-db'
// import type { BaseMessageChunk, ToolMessageChunk } from '@langchain/core/messages'
import traceLangchain from '@/server/projects-agent/tracers/trace-langchain'
import getAgentData from '@/server/projects-agent/agent/get-agent-data'
import getMetadata from '@/server/projects-agent/agent/get-metadata'
import { createMCPElicitationResume } from '@langchain/mcp-adapters'
// import { traceMcp } from '@/server/projects-agent/tracers/trace-mcp'
import getAgent from '@/server/projects-agent/agent/get-agent'
import { tokenMap } from '@/server/routes/api/chat-stream'
import { Command } from '@langchain/langgraph'
import { v4 as uuidv4 } from 'uuid'

import filterSpecialTagFactory from '~/server/utils/filter-special-tag'

const runtimeConfig = useRuntimeConfig()
const { appLangchainModelName, appLangchainModelApiKey } = runtimeConfig
const { appApiOrgCode, appChatbotEnabled } = runtimeConfig.public

// TODO use own token map instead chat-stream one when refactoed
// Map conversationId to token and date for authed api requests in MCP
// export const tokenMap = new Map<string, { date: Date; token: string }>()

function sendRequestError(code, message) {
  // setResponseStatus(event, code)
  // return {
  //   error: 'message',
  // }
  throw createError({
    statusCode: code,
    message: message,
  })
}

export default defineLazyEventHandler(() => {
  traceLangchain(
    'appChatbotEnabled:',
    appChatbotEnabled,
    'openaiApiKey:',
    !!appLangchainModelApiKey,
    'appLangchainModelModelName',
    !!appLangchainModelName
  )
  return defineEventHandler(async (event) => {
    // const { checkpointer } = await useCheckpointerDb()
    // return 404 if not configured
    if (!appLangchainModelApiKey || !appChatbotEnabled) {
      sendRequestError(404, 'Chat is not configured')
    }

    /* -------- Check user ------------ */

    const user = await getUser(event)
    if (!user) sendRequestError(401, 'Unauthorized')

    /* --------- Fetch Agent  --------- */

    const _id = getQuery(event)?.id
    if (!_id) sendRequestError(400, 'Missing required "id" query parameter')

    const id = parseInt(_id as string)
    if (isNaN(id)) sendRequestError(400, 'Wrong type for "id" query parameter')

    const agentData = await getAgentData({ id })
    if (!agentData) sendRequestError(404, 'Agent not found')

    // clean up token map as a bonus
    const now = new Date()
    for (const [key, value] of tokenMap.entries()) {
      const diff = now.getTime() - value.date.getTime()
      if (diff > 60 * 60 * 1000) {
        tokenMap.delete(key)
      }
    }

    /* --------- AuthN  --------- */

    const tokenHeader = getRequestHeader(event, 'authorization') || ''
    if (tokenHeader) {
      traceLangchain('chat-stream: got Authorization header provided')
    } else {
      traceLangchain('chat-stream: no Authorization header provided')
      sendRequestError(401, 'Not authorized')
    }

    // check admin priviledge for preview
    if (!agentData.isEnabled) {
      traceLangchain('chat-stream: agent is disabled, checking rights to preview')
      await checkAdminRights(event)
    }

    /* --------- Response headers  --------- */

    setResponseHeader(event, 'Content-Type', 'text/event-stream')
    setResponseHeader(event, 'Cache-Control', 'no-cache')
    setResponseHeader(event, 'Connection', 'keep-alive')
    setResponseHeader(event, 'X-Accel-Buffering', 'no')
    setResponseStatus(event, 200)

    /* --------- Conversation & TokenMap  --------- */

    const body = await readBody<{
      messages: Array<{ role: string; text: string }>
      conversationId?: string
      // answer to a pending MCP elicitation: { [interruptId]: { [requestKey]: { action, content } } }
      elicitationResponses?: Record<string, Record<string, any>>
    }>(event)

    const messages = body.messages || []

    let conversationId = body.conversationId || null
    if (conversationId) {
      // TODO: validate existence and ownership (this is done in persistance factory)
      traceLangchain('Resuming coverstion ', conversationId)
    } else {
      conversationId = uuidv4()
      traceLangchain('Starting new conversation with id:', conversationId)
    }

    // traceMcp('set token map ', conversationId)
    // tokenMap.set(conversationId, {
    //   date: new Date(),
    //   token: ('' + tokenHeader).replace('Bearer ', ''),
    // })

    const agent = await getAgent(agentData, event, tokenHeader)

    /* --------- Start coversation  --------- */

    traceLangchain(
      `Starting chat stream for conversation ${conversationId}  tools and ${messages.length} incoming messages`
    )

    const persistenceHandler = await createConversationPersistenceHandler({
      threadId: conversationId,
      organizationCode: appApiOrgCode,
      userId: user.id,
      agent: agentData,
    })
    const config = {
      configurable: {
        thread_id: conversationId,
      },
      callbacks: [persistenceHandler],
      // durability: "exit", // ← one checkpoint per turn, not per superstep
    }

    const customMetadata = getMetadata(agentData, user)

    function handleFlush(event: any) {
      const res = event.node.res
      if (typeof (res as any).flush === 'function') {
        ;(res as any).flush()
      }
    }

    function respond(output: any) {
      event.node.res.write(`data: ${JSON.stringify(output)}\n\n`)
      handleFlush(event)
    }

    // agent.getState is typed `never` because of the agent generics mess: cast it
    async function getInterrupts(): Promise<any[]> {
      const state = (await agent.getState(config)) as unknown as {
        tasks?: { interrupts?: any[] }[]
      }
      return (state.tasks ?? []).flatMap((t) => t.interrupts ?? [])
    }

    const filterSpecialTag = filterSpecialTagFactory()
    // TODO: fix typescript mess with agent.stream return type
    // TODO rethrow interrupt exception when chepointis enabled
    try {
      const elicitationResponses = body.elicitationResponses
      let streamInput: any

      if (elicitationResponses) {
        // Resume a paused run: checkpoint is still in the in-memory checkpointer
        traceLangchain(
          'Elicitation response from client:',
          JSON.stringify(elicitationResponses, null, 2)
        )
        const pending = await getInterrupts()
        if (!pending.length) {
          throw new Error('No pending elicitation for this conversation (expired?)')
        }
        const resume = {}
        for (const interrupt of pending) {
          const responses = elicitationResponses[interrupt.id]
          if (responses) Object.assign(resume, createMCPElicitationResume(interrupt, responses))
        }
        traceLangchain('Elicitation response command:', JSON.stringify(resume, null, 2))
        streamInput = new Command({ resume })
      } else {
        const transmitedMessages = await persistenceHandler.handleIncomingMessages(messages)

        traceAgentMemory('==========  MEMORIES  =======', persistenceHandler.messages?.length)
        traceAgentMemory(persistenceHandler.messages)
        traceAgentMemory('========== /MEMORIES =======')

        traceLangchain('==========  MESSAGES  =======', transmitedMessages?.length)
        traceLangchain(transmitedMessages)
        traceLangchain('========== /MESSAGES =======')

        // History comes from the custom memory: drop any stale checkpoint (abandoned
        // elicitation) so messages are not appended twice
        await clearThread(conversationId)
        streamInput = { messages: transmitedMessages, ...customMetadata }
      }

      let last_role = 'ai'
      let lastStatus = ''

      // send a status ("meta") event, skipping consecutive duplicates
      const sendStatus = (statusEvent: StatusEvent | null) => {
        if (!statusEvent) return
        const key = statusKey(statusEvent)
        if (key === lastStatus) return
        lastStatus = key
        last_role = 'meta'
        respond(statusEvent)
      }

      // fill the dead air before the first token
      sendStatus(thinkingEvent(conversationId))

      for await (const [mode, chunk] of (await agent.stream(streamInput, {
        ...config,
        streamMode: ['messages', 'tools' /*, 'updates' */],
      })) as AsyncIterableIterator<[string, any]>) {
        ///
        // if (mode != 'messages')
        //   console.log('XXXXXXXXXXXXXXXXXX', JSON.stringify(mode, null, 2), chunk.constructor.name)
        // console.log('MODE', mode)

        if (mode == 'tools') {
          /* HANDLE TOOLS (single source of truth for tool status) */
          const statusEvent = toolChunkToStatusEvent(chunk, conversationId)
          if (!statusEvent) {
            if (!['on_tool_event', 'on_tool_error'].includes(chunk?.event)) {
              console.error('Unknown tool event', chunk?.event)
            }
            continue
          }
          sendStatus(statusEvent)
          // once a tool is over, the model reads its result: back to "thinking"
          if (statusEvent.status !== 'start') {
            lastStatus = ''
            sendStatus(thinkingEvent(conversationId))
          }
        } else if (mode == 'messages') {
          /* HANDLE LLM INFERENCE */
          const [token] = chunk

          const tokenClass = token.lc_id?.[token.lc_id.length - 1]
          // Only AIMessageChunk matter here: tool calls and tool results are
          // reported by the 'tools' stream mode.
          if (tokenClass !== 'AIMessageChunk') continue
          // AI is deciding to call a tool (no text): handled by 'tools' mode
          if (token.tool_call_chunks?.length > 0) continue

          const content = token.contentBlocks || []

          // reasoning / thinking blocks are never shown, but tell the user
          if (content.some((part) => part.type === 'reasoning' || part.type === 'thinking')) {
            sendStatus(thinkingEvent(conversationId))
          }

          const text = filterSpecialTag(
            content
              .filter((part) => part.type == 'text')
              .map((part) => part.text)
              .join('')
          )
          // no empty chunks (they would reset the status bubble for nothing)
          if (!text) continue

          const role = 'ai'
          last_role = role
          lastStatus = ''
          respond({ text, role, is_done: false, conversationId })
        }
      }
      // Paused on an MCP elicitation? Keep the checkpoint (briefly) and ask the client.
      const interrupts = await getInterrupts()
      if (interrupts.length) {
        expireThreadLater(conversationId)
        respond({
          text: '',
          role: 'elicitations',
          is_done: true,
          conversationId,
          elicitations: interrupts.map((i: any) => ({ id: i.id, ...i.value })),
        })
        return
      }
      await clearThread(conversationId)

      // This is the authoritative "agent is done" signal
      // (openai had 'is_done:true' on last chunk but other providers don't)
      respond({ text: '', role: last_role, is_done: true, conversationId })
    } catch (err) {
      // TODO rethrow interrupt exception when chepointis enabled
      traceLangchain('Stream error:', err)
      // Extract a readable message (MCP/tool errors are often nested)
      const errorMessage =
        err?.cause?.message ?? // MCP transport errors
        err?.message ?? // standard Error
        'An unexpected error occurred'

      const output = {
        text: '',
        role: 'ai',
        is_done: true,
        conversationId,
        error: errorMessage,
      }
      respond(output)
    } finally {
      event.node.res.end()
    }
  })
})
