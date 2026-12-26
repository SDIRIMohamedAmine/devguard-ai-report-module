import type {
  AnalysisStatusView,
  PdfStatusView,
  ReportSummaryView,
  ReportView,
  ScanSummaryView,
} from './types'

/**
 * Configuration de l'API analysis.
 * - Dev (Vite proxy ou même origine) : base `''` → appels relatifs `/api/...`
 * - Intégration (shell Angular sur une autre origine) : l'hôte fournit
 *   l'URL de base de notre API, ex. `http://100.64.0.2:8080`
 * - `token` : jeton de session de l'utilisateur, transmis en
 *   `Authorization: Bearer <jwt>` (contrôle d'accès HS256 du backend).
 */
let apiBase = ''
let apiToken: string | null = null
/** Rappele a chaque reponse 401 : l'hote rafraichit le jeton puis update({ authToken }). */
let onUnauthorized: (() => void) | null = null

export interface ApiConfig {
  base?: string
  token?: string
  onUnauthorized?: (() => void) | null
}

export function configureApi(config: ApiConfig): void {
  if (config.base !== undefined) {
    apiBase = (config.base ?? '').replace(/\/+$/, '')
  }
  if (config.token !== undefined) {
    apiToken = config.token ? config.token : null
  }
  if (config.onUnauthorized !== undefined) {
    onUnauthorized = config.onUnauthorized
  }
}

/**
 * Reponse 401 : jeton absent, expire ou refuse par JwtAuthFilter. Distincte des
 * autres erreurs pour que la page signale une reconnexion plutot qu'une panne.
 */
export class UnauthorizedError extends Error {
  constructor(message: string = AUTH_ERROR) {
    super(message)
    this.name = 'UnauthorizedError'
  }
}

function notifyUnauthorized(): void {
  try {
    onUnauthorized?.()
  } catch {
    /* une erreur du callback hote ne doit pas masquer la 401 */
  }
}

function authHeaders(): Record<string, string> {
  return apiToken ? { Authorization: `Bearer ${apiToken}` } : {}
}

function url(path: string): string {
  return `${apiBase}${path}`
}

const AUTH_ERROR = 'Authentification requise : la session n’est pas reconnue'

async function handle<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    notifyUnauthorized()
    throw new UnauthorizedError()
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export async function requestAnalysis(scanId: string): Promise<AnalysisStatusView> {
  const res = await fetch(url(`/api/analyses/${encodeURIComponent(scanId)}`), {
    method: 'POST',
    headers: authHeaders(),
  })
  return handle<AnalysisStatusView>(res)
}

/**
 * Catalogue des scans du module scan (sélecteur de l'interface).
 * 401 -> jeton à rafraîchir · 503 -> message « error » renvoyé par le serveur
 * (module scan injoignable), affiché tel quel dans le sélecteur.
 */
export async function listScans(): Promise<ScanSummaryView[]> {
  const res = await fetch(url('/api/scans'), { headers: authHeaders() })
  if (res.status === 401) {
    notifyUnauthorized()
    throw new UnauthorizedError()
  }
  if (res.status === 503) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? 'Module scan injoignable — réessayez dans un instant')
  }
  return handle<ScanSummaryView[]>(res)
}

export async function getStatus(scanId: string): Promise<AnalysisStatusView | null> {
  const res = await fetch(url(`/api/analyses/${encodeURIComponent(scanId)}`), {
    headers: authHeaders(),
  })
  if (res.status === 404) return null
  return handle<AnalysisStatusView>(res)
}

export async function getReport(scanId: string): Promise<ReportView | null> {
  const res = await fetch(url(`/api/reports/${encodeURIComponent(scanId)}`), {
    headers: authHeaders(),
  })
  if (res.status === 404) return null
  return handle<ReportView>(res)
}

/**
 * Historique des rapports (page « mes rapports »), du plus récent au plus ancien.
 * 401 -> jeton à rafraîchir.
 */
export async function listReports(): Promise<ReportSummaryView[]> {
  const res = await fetch(url('/api/reports'), { headers: authHeaders() })
  if (res.status === 401) {
    notifyUnauthorized()
    throw new UnauthorizedError()
  }
  return handle<ReportSummaryView[]>(res)
}

export async function requestPdf(scanId: string): Promise<PdfStatusView> {
  const res = await fetch(url(`/api/reports/${encodeURIComponent(scanId)}/pdf`), {
    method: 'POST',
    headers: authHeaders(),
  })
  return handle<PdfStatusView>(res)
}

export async function pdfReady(scanId: string): Promise<boolean> {
  const res = await fetch(url(`/api/reports/${encodeURIComponent(scanId)}/pdf`), {
    headers: authHeaders(),
  })
  if (res.status === 401) {
    notifyUnauthorized()
    return false
  }
  if (!res.ok) return false
  const type = res.headers.get('content-type') ?? ''
  return type.includes('application/pdf')
}

export async function downloadPdf(scanId: string): Promise<void> {
  const res = await fetch(url(`/api/reports/${encodeURIComponent(scanId)}/pdf`), {
    headers: authHeaders(),
  })
  if (res.status === 401) {
    notifyUnauthorized()
    throw new UnauthorizedError()
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`)
  }
  const blob = await res.blob()
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = `report-${scanId}.pdf`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(objectUrl)
}

export type ChatTurn = { role: 'user' | 'assistant'; content: string }

export interface ChatHandlers {
  onToken: (token: string) => void
  onDone: () => void
  onError: (message: string) => void
}

/**
 * Conversation déjà enregistrée côté serveur pour ce rapport.
 * Restituée au chargement de la page : rafraîchir ne perd pas les échanges.
 */
export async function getChatHistory(scanId: string): Promise<ChatTurn[]> {
  let res: Response
  try {
    res = await fetch(url(`/api/analyses/${encodeURIComponent(scanId)}/chat`), {
      headers: authHeaders(),
    })
  } catch {
    return []
  }
  if (res.status === 401) {
    notifyUnauthorized()
    return []
  }
  if (!res.ok) return []
  try {
    const data = (await res.json()) as { messages?: ChatTurn[] }
    return Array.isArray(data.messages) ? data.messages : []
  } catch {
    return []
  }
}

/**
 * Conversation en streaming SSE (POST, donc fetch + ReadableStream,
 * EventSource ne gère pas le POST).
 * Événements serveur : token {t} · done {} · error {message}
 */
export async function streamChat(
  scanId: string,
  message: string,
  history: ChatTurn[],
  handlers: ChatHandlers,
): Promise<void> {
  let res: Response
  try {
    res = await fetch(url(`/api/analyses/${encodeURIComponent(scanId)}/chat`), {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    })
  } catch {
    handlers.onError('Connexion à l\'API impossible')
    return
  }

  if (res.status === 401) {
    notifyUnauthorized()
    handlers.onError(AUTH_ERROR)
    return
  }
  if (res.status === 404) {
    handlers.onError('Analyse introuvable')
    return
  }
  if (res.status === 400) {
    handlers.onError('Message vide')
    return
  }
  if (!res.ok || !res.body) {
    handlers.onError(`HTTP ${res.status} ${res.statusText}`)
    return
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let terminal: 'done' | 'error' | null = null

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      let sep: number
      while ((sep = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, sep)
        buffer = buffer.slice(sep + 2)
        const parsed = parseFrame(frame)
        if (parsed.type === 'token') handlers.onToken(parsed.token)
        else if (parsed.type === 'done') terminal = 'done'
        else if (parsed.type === 'error') {
          handlers.onError(parsed.message)
          terminal = 'error'
        }
      }
    }
  } catch {
    handlers.onError('Flux interrompu')
    return
  }

  if (terminal === 'done') handlers.onDone()
  else if (terminal === null) handlers.onError('Flux interrompu')
}

type ParsedFrame =
  | { type: 'token'; token: string }
  | { type: 'done' }
  | { type: 'error'; message: string }
  | { type: 'ignore' }

function parseFrame(frame: string): ParsedFrame {
  let event = ''
  let data = ''
  for (const line of frame.split('\n')) {
    if (line.startsWith('event:')) event = line.slice(6).trim()
    else if (line.startsWith('data:')) data += line.slice(5).trim()
  }
  if (!event && !data) return { type: 'ignore' }

  if (event === 'token') {
    try {
      const parsed = JSON.parse(data || '{}') as { t?: string }
      return { type: 'token', token: parsed.t ?? '' }
    } catch {
      return { type: 'token', token: data }
    }
  }
  if (event === 'done') return { type: 'done' }
  if (event === 'error') {
    try {
      const parsed = JSON.parse(data || '{}') as { message?: string }
      return { type: 'error', message: parsed.message ?? 'Erreur' }
    } catch {
      return { type: 'error', message: data || 'Erreur' }
    }
  }
  return { type: 'ignore' }
}
