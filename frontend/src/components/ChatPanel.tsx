import { useEffect, useRef, useState } from 'react'
import { getChatHistory, streamChat, type ChatTurn } from '../api'
import { IconSpark } from './Icons'

interface Props {
  scanId: string
}

const SUGGESTIONS = [
  'Résume les vulnérabilités critiques',
  'Que dois-je corriger en premier ?',
  'Pourquoi ce correctif est-il urgent ?',
]

export default function ChatPanel({ scanId }: Props) {
  const [messages, setMessages] = useState<ChatTurn[]>([])
  const [loading, setLoading] = useState(true)
  const [partial, setPartial] = useState('')
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const logRef = useRef<HTMLDivElement | null>(null)

  // Restaure la conversation enregistrée pour ce rapport : c'est elle qui fait
  // survivre l'échange au rechargement de la page. `scanId` change → on repart
  // de la conversation du rapport demandé.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setMessages([])
    getChatHistory(scanId)
      .then((history) => {
        if (!cancelled) setMessages(history)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [scanId])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, partial, error])

  const send = async (text: string) => {
    const message = text.trim()
    if (!message || streaming) return

    setInput('')
    setError(null)
    setPartial('')
    setStreaming(true)

    const history = [...messages]
    setMessages((prev) => [...prev, { role: 'user', content: message }])

    let acc = ''
    try {
      await streamChat(scanId, message, history, {
        onToken: (t) => {
          acc += t
          setPartial(acc)
        },
        onDone: () => {
          setMessages((prev) => [...prev, { role: 'assistant', content: acc }])
          setPartial('')
          setStreaming(false)
        },
        onError: (msg) => {
          if (acc) {
            setMessages((prev) => [...prev, { role: 'assistant', content: acc }])
          }
          setError(msg)
          setPartial('')
          setStreaming(false)
        },
      })
    } catch {
      setError('Erreur inattendue')
      setPartial('')
      setStreaming(false)
    }
  }

  return (
    <section className="chat-panel" aria-label="Conversation avec l'assistant IA">
      <header className="chat-head">
        <span className="kicker">
          <IconSpark size={13} />
          Conversation IA
        </span>
        <span className="chat-meta">streaming</span>
      </header>

      <div className="chat-log" ref={logRef}>
        {messages.length === 0 && !streaming && !loading && (
          <div className="chat-empty">
            Posez une question sur cette analyse. L'assistant répond uniquement à partir du
            rapport et du corpus CVE.
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`chat-msg chat-msg--${m.role}`}>
            <span className="chat-role">{m.role === 'user' ? 'Vous' : 'DevGuard'}</span>
            <div className="chat-bubble">{m.content}</div>
          </div>
        ))}

        {streaming && (
          <div className="chat-msg chat-msg--assistant chat-msg--streaming">
            <span className="chat-role">DevGuard</span>
            <div className="chat-bubble">
              {partial || '…'}
              <span className="chat-caret" aria-hidden="true" />
            </div>
          </div>
        )}

        {error && (
          <div className="chat-error" role="alert">
            {error}
          </div>
        )}
      </div>

      {messages.length === 0 && !streaming && !loading && (
        <div className="chat-suggestions">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className="chip-btn"
              onClick={() => void send(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault()
          void send(input)
        }}
      >
        <input
          className="chat-input"
          value={input}
          placeholder="Poser une question sur l'analyse…"
          onChange={(e) => setInput(e.target.value)}
          disabled={streaming}
          aria-label="Votre question"
        />
        <button type="submit" className="btn btn-primary" disabled={streaming || !input.trim()}>
          {streaming ? '…' : 'Envoyer'}
        </button>
      </form>
    </section>
  )
}
