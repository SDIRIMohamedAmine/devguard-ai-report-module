import { useCallback, useRef, useState } from 'react'
import { downloadPdf, getReport, getStatus, pdfReady, requestAnalysis, requestPdf } from './api'
import ControlPanel from './components/ControlPanel'
import EmptyState from './components/EmptyState'
import { IconAlert, IconShield } from './components/Icons'
import ProgressPanel, { STATUS_LABEL } from './components/ProgressPanel'
import ReportSkeleton from './components/ReportSkeleton'
import ReportView from './components/ReportView'
import type { ReportView as ReportDto } from './types'

type Phase = 'idle' | 'starting' | 'analyzing' | 'ready' | 'error'

const TERMINAL = new Set(['COMPLETED', 'PARTIAL', 'FAILED'])

const PHASE_LABEL: Record<Phase, string> = {
  idle: 'En veille',
  starting: 'Requête…',
  analyzing: 'Analyse en cours',
  ready: 'Rapport prêt',
  error: 'Erreur',
}

export default function App() {
  const [scanId, setScanId] = useState('scan-001')
  const [phase, setPhase] = useState<Phase>('idle')
  const [status, setStatus] = useState<string | null>(null)
  const [report, setReport] = useState<ReportDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pdfState, setPdfState] = useState<'idle' | 'generating' | 'ready'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [step, setStep] = useState(0)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPoll = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }

  const stopElapsed = () => {
    if (elapsedRef.current) {
      clearInterval(elapsedRef.current)
      elapsedRef.current = null
    }
  }

  const pollPdf = (id: string) => {
    let tries = 0
    setPdfState('generating')
    const t = setInterval(async () => {
      tries += 1
      try {
        if (await pdfReady(id)) {
          clearInterval(t)
          setPdfState('ready')
        }
      } catch {
        /* encore en cours */
      }
      if (tries > 30) {
        clearInterval(t)
        setPdfState((s) => (s === 'ready' ? s : 'idle'))
      }
    }, 1000)
  }

  const finish = useCallback(async (id: string) => {
    stopPoll()
    stopElapsed()
    setStep(3)
    try {
      const rep = await getReport(id)
      setReport(rep)
      setPhase('ready')
      await requestPdf(id)
      pollPdf(id)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setPhase('error')
    }
  }, [])

  const start = async () => {
    stopPoll()
    stopElapsed()
    setReport(null)
    setError(null)
    setStatus(null)
    setPdfState('idle')
    setElapsed(0)
    setStep(1)
    setPhase('starting')
    try {
      const s = await requestAnalysis(scanId)
      setStatus(s.status)
      setPhase('analyzing')
      const t0 = Date.now()
      elapsedRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - t0) / 1000))
      }, 1000)

      pollRef.current = setInterval(async () => {
        try {
          const st = await getStatus(scanId)
          if (!st) return
          setStatus(st.status)
          if (st.status === 'IN_PROGRESS' || st.status === 'PENDING') setStep(2)
          if (TERMINAL.has(st.status)) {
            await finish(scanId)
          }
        } catch (e) {
          stopPoll()
          stopElapsed()
          setError(e instanceof Error ? e.message : String(e))
          setPhase('error')
        }
      }, 1000)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setPhase('error')
    }
  }

  const handlePdfAction = async () => {
    if (pdfState === 'ready') {
      try {
        await downloadPdf(scanId)
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
      return
    }
    setPdfState('generating')
    try {
      await requestPdf(scanId)
      pollPdf(scanId)
    } catch (e) {
      setPdfState('idle')
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const running = phase === 'starting' || phase === 'analyzing'
  const loadingReport =
    running && status !== null && TERMINAL.has(status) && report === null && step >= 3

  const phaseBadge =
    phase === 'analyzing' ? STATUS_LABEL[status ?? ''] ?? PHASE_LABEL[phase] : PHASE_LABEL[phase]

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <span className="logo" aria-hidden="true">
              <IconShield size={22} />
            </span>
            <span className="brand-text">
              <span className="brand-name">DEVGUARD</span>
              <span className="brand-sub">analyse de vulnérabilités Docker</span>
            </span>
          </div>
          <div
            className={`phase-pill phase--${phase}`}
            role="status"
            aria-live="polite"
            aria-label={`État : ${phaseBadge}`}
          >
            <span className={`led ${running ? 'led--live' : ''}`} aria-hidden="true" />
            <span aria-hidden="true">{phaseBadge}</span>
          </div>
        </div>
      </header>

      <main className="container">
        <ControlPanel
          scanId={scanId}
          onScanIdChange={setScanId}
          running={running}
          ready={phase === 'ready'}
          pdfState={pdfState}
          onAnalyze={() => void start()}
          onPdfAction={() => void handlePdfAction()}
        />

        {running && <ProgressPanel status={status} step={step} elapsed={elapsed} />}

        {status && !running && !report && !error && (
          <div className={`status-line status--${status.toLowerCase()}`} role="status">
            <span className="led" aria-hidden="true" />
            Statut : <strong>{STATUS_LABEL[status] ?? status}</strong>
          </div>
        )}

        {error && (
          <div className="alert-panel" role="alert">
            <IconAlert size={16} />
            <div className="alert-body">
              <strong>Erreur</strong>
              <p>{error}</p>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => void start()}>
              Réessayer
            </button>
          </div>
        )}

        {phase === 'idle' && <EmptyState scanId={scanId} onAnalyze={() => void start()} />}

        {loadingReport && <ReportSkeleton />}

        {report && (
          <ReportView report={report} pdfState={pdfState} onPdfAction={() => void handlePdfAction()} />
        )}
      </main>

      <footer className="app-footer">
        <span>Prototype DevGuard</span>
        <span aria-hidden="true">·</span>
        <span>
          module <code>analysis</code> (Spring Boot)
        </span>
        <span aria-hidden="true">·</span>
        <span>scan mock type Clair</span>
        <span aria-hidden="true">·</span>
        <span>
          LLM via <strong>Spring AI</strong> + Groq Cloud
        </span>
      </footer>
    </div>
  )
}
