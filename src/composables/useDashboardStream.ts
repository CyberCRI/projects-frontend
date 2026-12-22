// Charge le tableau de bord via le flux SSE de /api/admin/dashboard, avec l'avancement du calcul.
// EventSource ne permet pas d'envoyer l'en-tête Authorization : on lit le flux avec fetch.
import type { DashboardProgress } from '~/server/utils/dashboard/buildDashboard'
import type { DashboardData } from '~/server/utils/dashboard/types'
import { useDashboardAuth } from '~/composables/useDashboardAuth'
import { onBeforeUnmount, ref, shallowRef } from 'vue'

export interface DashboardStreamError {
  statusCode: number
  message?: string
}

export function useDashboardStream() {
  const auth = useDashboardAuth()
  const data = shallowRef<DashboardData | null>(null)
  const stale = ref(false)
  const pending = ref(false)
  const error = ref<DashboardStreamError | null>(null)
  const progress = ref<DashboardProgress | null>(null)
  let controller: AbortController | null = null

  async function load(refresh = false) {
    controller?.abort()
    const ctrl = new AbortController()
    controller = ctrl
    pending.value = true
    error.value = null
    progress.value = null
    try {
      const h = auth()
      const res = await fetch(`/api/admin/dashboard${refresh ? '?refresh=1' : ''}`, {
        headers: { Accept: 'text/event-stream', ...(h ? { Authorization: h } : {}) },
        signal: ctrl.signal,
      })
      if (!res.ok || !res.body) {
        error.value = { statusCode: res.status }
        return
      }
      let gotResult = false
      const onMessage = (name: string, raw: string) => {
        const payload = JSON.parse(raw)
        if (name === 'progress') progress.value = payload
        else if (name === 'result') {
          data.value = payload.data
          stale.value = !!payload.stale
          gotResult = true
        } else if (name === 'error') error.value = payload
      }
      await readEventStream(res.body, onMessage)
      if (!gotResult && !error.value) error.value = { statusCode: 0, message: 'stream ended' }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') error.value = { statusCode: 0, message: String(e) }
    } finally {
      if (controller === ctrl) {
        pending.value = false
        controller = null
      }
    }
  }

  onBeforeUnmount(() => controller?.abort())

  return { data, stale, pending, error, progress, load }
}

// Lecteur SSE minimal : messages séparés par une ligne vide, champs « event: » et « data: ».
async function readEventStream(
  body: ReadableStream<Uint8Array>,
  onMessage: (event: string, data: string) => void
) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  const flush = (block: string) => {
    let name = 'message'
    const lines: string[] = []
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('event:')) name = line.slice(6).trim()
      else if (line.startsWith('data:')) lines.push(line.slice(5).replace(/^ /, ''))
    }
    if (lines.length) onMessage(name, lines.join('\n'))
  }
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    let m: RegExpExecArray | null
    while ((m = /\r?\n\r?\n/.exec(buf))) {
      flush(buf.slice(0, m.index))
      buf = buf.slice(m.index + m[0].length)
    }
  }
  buf += decoder.decode()
  if (buf.trim()) flush(buf)
}
