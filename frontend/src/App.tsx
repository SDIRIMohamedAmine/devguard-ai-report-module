import { useCallback, useRef, useState } from 'react'
import { getReport, getStatus, pdfReady, requestAnalysis, requestPdf } from './api'
import type { ReportView, VulnerabilityView } from './types'

type Phase = 'idle' | 'starting' | 'analyzing' | 'ready' | 'error'
type SeverityFilter = 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'

const TERMINAL = new Set(['COMPLETED', 'PARTIAL', 'FAILED'])

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'En attente',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
  PARTIAL: 'Partiel',
  FAILED: 'Échec',
}

const SEVERITIES: SeverityFilter[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

export default function App() {
  const [scanId, setScanId] = useState('scan-001')
  const [phase, setPhase] = useState<Phase>('idle')
  const [status, setStatus] = useState<string | null>(null)
  const [report, setReport] = useState<ReportView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pdfState, setPdfState] = useState<'idle' | 'generating' | 'ready'>('idle')
  const [filter, setFilter] = useState<SeverityFilter>('ALL')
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
    setFilter('ALL')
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

  const downloadPdf = () => {
    window.open(`/api/reports/${encodeURIComponent(scanId)}/pdf`, '_blank')
  }

  const severityClass = (sev: string) => {
    switch (sev) {
      case 'CRITICAL':
        return 'sev sev-critical'
      case 'HIGH':
        return 'sev sev-high'
      case 'MEDIUM':
        return 'sev sev-medium'
      default:
        return 'sev sev-low'
    }
  }

  const running = phase === 'starting' || phase === 'analyzing'

  const counts = report
    ? report.vulnerabilities.reduce(
        (acc, v) => {
          acc[v.severity] = (acc[v.severity] ?? 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )
    : {}

  const aiCount = report
    ? report.vulnerabilities.filter((v) => v.aiGenerated).length
    : 0

  const filtered: VulnerabilityView[] = report
    ? filter === 'ALL'
      ? report.vulnerabilities
      : report.vulnerabilities.filter((v) => v.severity === filter)
    : []

  const STEPS = ['Requête', 'Scan & findings', 'Analyse IA', 'Rapport']

  return (
    <div className="container">
      <header>
        <div className="brand">
          <div className="logo" aria-hidden>
            DG
          </div>
          <div>
            <h1>
              DevGuard <span className="sub">— analyse de vulnérabilités Docker</span>
            </h1>
            <p className="tagline">
              Le scanner détecte, l'IA explique. Les sections{' '}
              <em className="ai-marker">[IA]</em> sont générées par un modèle de langage.
            </p>
          </div>
        </div>
      </header>

      <section className="controls">
        <label>
          Scan ID
          <input
            value={scanId}
            onChange={(e) => setScanId(e.target.value)}
            placeholder="scan-001"
            disabled={running}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !running && scanId.trim()) void start()
            }}
          />
        </label>
        <button onClick={start} disabled={running || !scanId.trim()}>
          {running ? 'Analyse en cours…' : 'Lancer l’analyse'}
        </button>
        {phase === 'ready' && (
          <button
            className="secondary"
            onClick={downloadPdf}
            disabled={pdfState === 'generating'}
          >
            {pdfState === 'generating'
              ? 'Génération du PDF…'
              : pdfState === 'ready'
                ? 'Télécharger le PDF'
                : 'PDF'}
          </button>
        )}
        {phase === 'error' && (
          <button onClick={start} disabled={running || !scanId.trim()}>
            Réessayer
          </button>
        )}
      </section>

      {running && (
        <section className="progress-card">
          <ol className="steps">
            {STEPS.map((label, i) => (
              <li
                key={label}
                className={
                  i < step ? 'step done' : i === step ? 'step active' : 'step'
                }
              >
                <span className="dot">{i < step ? '✓' : i + 1}</span>
                {label}
              </li>
            ))}
          </ol>
          <p className="elapsed">
            <span className="pulse">●</span> {STATUS_LABEL[status ?? ''] ?? status} —{' '}
            {elapsed}s
          </p>
        </section>
      )}

      {status && !running && (
        <div className={`status status-${status.toLowerCase()}`}>
          Statut : <strong>{STATUS_LABEL[status] ?? status}</strong>
        </div>
      )}

      {error && (
        <div className="error">
          Erreur : {error}
          <button className="link-btn" onClick={start}>
            Réessayer
          </button>
        </div>
      )}

      {phase === 'idle' && (
        <section className="empty">
          <h2>Prêt à analyser</h2>
          <p>
            Entrez un <strong>Scan ID</strong> (ex. <code>scan-001</code>) puis lancez
            l'analyse. Le module scan fournit les findings, l'IA produit explication,
            impact et recommandations — le tout réuni dans un rapport PDF.
          </p>
        </section>
      )}

      {report && (
        <section className="report">
          <div className="report-head">
            <div className="report-title">
              <h2>Rapport — {report.scanId}</h2>
              <span className={`badge badge-${report.status.toLowerCase()}`}>
                {STATUS_LABEL[report.status] ?? report.status}
              </span>
            </div>
            <ul className="meta">
              <li>
                <span>Image</span> {report.image ?? 'N/A'}
              </li>
              <li>
                <span>Scanner</span> {report.scannerVersion ?? 'N/A'}
              </li>
              <li>
                <span>Date du scan</span> {report.scanDate ?? 'N/A'}
              </li>
            </ul>
            {report.errorMessage && <p className="error">{report.errorMessage}</p>}
          </div>

          <div className="stats">
            <div className="stat">
              <strong>{report.vulnerabilities.length}</strong>
              <span>Vulnérabilités</span>
            </div>
            <div className="stat stat-ai">
              <strong>
                {aiCount}/{report.vulnerabilities.length}
              </strong>
              <span>Analyse IA</span>
            </div>
            {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) =>
              counts[sev] ? (
                <div key={sev} className="stat">
                  <strong className={severityClass(sev).replace('sev ', 'sev-text ')}>
                    {counts[sev]}
                  </strong>
                  <span>{sev}</span>
                </div>
              ) : null,
            )}
          </div>

          <div className="legend">
            <span className="legend-scanner">■ Données du scanner</span>
            <span className="legend-ai">■ Interprétation IA (générée)</span>
          </div>

          <div className="filters" role="group" aria-label="Filtrer par sévérité">
            {SEVERITIES.map((s) => (
              <button
                key={s}
                className={`chip ${filter === s ? 'chip-on' : ''}`}
                onClick={() => setFilter(s)}
                disabled={s !== 'ALL' && !counts[s]}
              >
                {s === 'ALL' ? 'Toutes' : s}
                {s !== 'ALL' && counts[s] ? ` ${counts[s]}` : ''}
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="count">Aucune vulnérabilité pour ce filtre.</p>
          )}

          {filtered.map((v) => (
            <article key={`${v.cveId}-${v.packageName ?? ''}`} className="vuln">
              <header className="vuln-head">
                <span className={severityClass(v.severity)}>{v.severity}</span>
                <h3>{v.cveId}</h3>
                {v.packageName && (
                  <span className="pkg">
                    {v.packageName}
                    {v.installedVersion && ` ${v.installedVersion}`}
                    {v.fixedVersion && (
                      <span className="fix"> → correctif {v.fixedVersion}</span>
                    )}
                  </span>
                )}
              </header>

              {v.scannerDescription && (
                <p className="scanner-line">
                  <strong>Scanner :</strong> {v.scannerDescription}
                </p>
              )}

              {v.aiGenerated ? (
                <div className="ai-block">
                  <p>
                    <strong className="ai-marker">[IA] Explication :</strong>{' '}
                    <em>{v.explanation ?? '—'}</em>
                  </p>
                  {v.impact && (
                    <p>
                      <strong className="ai-marker">[IA] Impact :</strong> <em>{v.impact}</em>
                    </p>
                  )}
                  {v.recommendation && (
                    <p>
                      <strong className="ai-marker">[IA] Recommandation :</strong>{' '}
                      <em>{v.recommendation}</em>
                    </p>
                  )}
                  {!v.contextSufficient && (
                    <p className="warn">Contexte insuffisant pour une analyse complète.</p>
                  )}
                  {v.sources.length > 0 && (
                    <p className="sources">
                      <strong>Sources :</strong> {v.sources.join(' · ')}
                    </p>
                  )}
                </div>
              ) : (
                <div className="ai-block missing">
                  <em className="ai-marker">[IA] Analyse IA indisponible pour cette vulnérabilité.</em>
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      <footer>
        Prototype DevGuard — module <code>analysis</code> (Pyramid) · scan mock type Clair ·
        LLM via <strong>Spring AI</strong> + Groq Cloud
      </footer>
    </div>
  )
}
