import { useCallback, useEffect, useRef, useState } from 'react'
import {
  configureApi,
  downloadPdf,
  getReport,
  getStatus,
  listReports,
  listScans,
  pdfReady,
  requestAnalysis,
  requestPdf,
  UnauthorizedError,
} from './api'
import ChatPanel from './components/ChatPanel'
import ControlPanel from './components/ControlPanel'
import EmptyState from './components/EmptyState'
import { IconAlert, IconShield } from './components/Icons'
import ProgressPanel, { STATUS_LABEL } from './components/ProgressPanel'
import ReportSkeleton from './components/ReportSkeleton'
import ReportView from './components/ReportView'
import ScanPicker from './components/ScanPicker'
import type { ReportView as ReportDto, ScanSummaryView } from './types'

type Phase = 'idle' | 'starting' | 'analyzing' | 'ready' | 'error'

const TERMINAL = new Set(['COMPLETED', 'PARTIAL', 'FAILED'])

const PHASE_LABEL: Record<Phase, string> = {
  idle: 'En veille',
  starting: 'Requête…',
  analyzing: 'Analyse en cours',
  ready: 'Rapport prêt',
  error: 'Erreur',
}

/**
 * Page embarquable : ni header, ni sidebar, ni footer, ni routeur propres.
 * L'hôte (shell Angular de Module A) possède la navigation et la chrome ;
 * cette page ne remplit que la zone principale.
 */
export interface AiAdvisorPageProps {
  /** Identifiant d'analyse lu par l'hôte depuis la route `:runId`. */
  runId?: string
  /** URL de base de l'API analysis (vide = appels relatifs, même origine). */
  apiBase?: string
  /** Jeton de session de l'utilisateur, transmis en `Authorization: Bearer`. */
  authToken?: string
  /** true dans le shell hôte : désactive la hauteur 100vh. */
  embedded?: boolean
  /**
   * Charge le rapport dès l'ouverture, sans clic sur « Lancer l'analyse ».
   * Flux « Explain with AI » venu du rapport de scan. false par défaut :
   * un runId seul n'entraîne aucune requête.
   */
  autoLoad?: boolean
  /** L'utilisateur veut ouvrir le résultat brut de cette analyse. */
  onOpenScan?: (runId: string) => void
  /** Un rapport a été généré (pour rafraîchir badges/historique côté hôte). */
  onReportReady?: (runId: string) => void
  /** L'utilisateur veut revenir à la liste des projets. */
  onBackToProjects?: () => void
  /**
   * Une requête a répondu 401 : jeton absent, expiré ou refusé par le serveur.
   * L'hôte rafraîchit alors le jeton et rappelle `update({ authToken })`.
   * Équivalent de l'événement DOM `authRequired` — n'utiliser qu'un des deux.
   */
  onUnauthorized?: () => void
}

export default function AiAdvisorPage(props: AiAdvisorPageProps) {
  const { runId, apiBase, authToken, embedded, autoLoad, onOpenScan, onReportReady, onBackToProjects } =
    props

  const [scanId, setScanId] = useState(runId ?? '')
  const [scans, setScans] = useState<ScanSummaryView[]>([])
  const [scansLoading, setScansLoading] = useState(true)
  const [scansError, setScansError] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [status, setStatus] = useState<string | null>(null)
  const [report, setReport] = useState<ReportDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pdfState, setPdfState] = useState<'idle' | 'generating' | 'ready'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [step, setStep] = useState(0)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null)
  /** Dernier callback 401 fourni par l'hôte (référentiel pour éviter la closure périmée). */
  const onUnauthorizedRef = useRef<(() => void) | undefined>(undefined)
  /** Vrai tant qu'une 401 a interrompu le chargement : déclenche la reprise au jeton suivant. */
  const authFailedRef = useRef(false)
  /** runId déjà auto-chargé, pour ne relancer qu'une fois par analyse. */
  const autoStartedRef = useRef<string | null>(null)
  /** Auto-déjà tentée : on ne relance la détection qu'une fois par page. */
  const autoDetectDoneRef = useRef(false)

  // Référentiel du callback : relu à chaque appel, jamais capturé en dur.
  useEffect(() => {
    onUnauthorizedRef.current = props.onUnauthorized
  })

  useEffect(() => {
    configureApi({
      base: apiBase ?? '',
      token: authToken ?? '',
      onUnauthorized: () => onUnauthorizedRef.current?.(),
    })
  }, [apiBase, authToken])

  /**
   * Catalogue du module scan (module D) : alimente le sélecteur à la place
   * d'un identifiant tapé à la main. Rechargé si l'hôte rafraîchit son jeton.
   */
  const loadScans = useCallback(async () => {
    setScansLoading(true)
    setScansError(null)
    try {
      setScans(await listScans())
    } catch (e) {
      setScansError(e instanceof Error ? e.message : String(e))
    } finally {
      setScansLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadScans()
  }, [loadScans, authToken])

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

  /** Mémorise une 401 pour la reprise au jeton suivant. @return vrai si 401. */
  const noteAuthFailure = (e: unknown): boolean => {
    if (e instanceof UnauthorizedError) {
      authFailedRef.current = true
      return true
    }
    return false
  }

  /**
   * Erreur de parcours : marque une 401 le cas échéant, puis affiche un
   * message explicite — jamais un « HTTP 401 » nu, jamais un échec silencieux.
   */
  const fail = (e: unknown) => {
    noteAuthFailure(e)
    setError(e instanceof Error ? e.message : String(e))
    setPhase('error')
  }

  /**
   * Repart sur un état vierge pour `nextId` : utilisé par la navigation de
   * l'hôte (runId) et par le sélecteur de scans. Un nouvel autoLoad repart
   * bien de zéro, sans rapport ni statut de la sélection précédente.
   */
  const resetToIdle = (nextId: string) => {
    stopPoll()
    stopElapsed()
    setScanId(nextId)
    setPhase('idle')
    setStatus(null)
    setReport(null)
    setError(null)
    setPdfState('idle')
    setElapsed(0)
    setStep(0)
    autoStartedRef.current = null
    authFailedRef.current = false
  }

  /**
   * Choix dans le sélecteur de scans (plus de scan tapé à la main) : repart
   * d'un état vierge et marque le scan comme traité par l'utilisateur, pour
   * que l'autoLoad de l'hôte ne ré-arme pas l'ancien `runId` par-dessus.
   * Une analyse en cours interdit le changement (le sélecteur est verrouillé).
   */
  const selectScan = (scan: ScanSummaryView) => {
    if (phase === 'starting' || phase === 'analyzing') return
    resetToIdle(scan.scanId)
    autoStartedRef.current = scan.scanId
  }

  // Le shell peut changer de `:runId` (navigation entre deux analyses).
  const lastRunRef = useRef(runId)
  useEffect(() => {
    if (lastRunRef.current === runId) return
    lastRunRef.current = runId
    resetToIdle(runId ?? '')
  }, [runId])

  // Nettoyage au démontage (le shell recrée/réutilise ce composant).
  useEffect(
    () => () => {
      stopPoll()
      stopElapsed()
    },
    [],
  )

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

  const finish = useCallback(
    async (id: string) => {
      stopPoll()
      stopElapsed()
      setStep(3)
      try {
        const rep = await getReport(id)
        setReport(rep)
        setPhase('ready')
        if (rep) onReportReady?.(id)
        await requestPdf(id)
        pollPdf(id)
      } catch (e) {
        fail(e)
      }
    },
    [onReportReady],
  )

  const start = async (idOverride?: string) => {
    const id = (idOverride ?? scanId).trim()
    if (!id) return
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
      const s = await requestAnalysis(id)
      setStatus(s.status)
      setPhase('analyzing')
      const t0 = Date.now()
      elapsedRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - t0) / 1000))
      }, 1000)

      pollRef.current = setInterval(async () => {
        try {
          const st = await getStatus(id)
          if (!st) return
          setStatus(st.status)
          if (st.status === 'IN_PROGRESS' || st.status === 'PENDING') setStep(2)
          if (TERMINAL.has(st.status)) {
            await finish(id)
          }
        } catch (e) {
          stopPoll()
          stopElapsed()
          fail(e)
        }
      }, 1000)
    } catch (e) {
      fail(e)
    }
  }

  // autoLoad : le shell demande le chargement dès qu'un runId est fourni
  // (flux « Explain with AI » venu du rapport de scan). Sans cette prop, un
  // runId seul ne déclenche aucune requête — l'utilisateur clique.
  useEffect(() => {
    if (!autoLoad) return
    const id = (runId ?? '').trim()
    if (!id || autoStartedRef.current === id) return
    if (phase !== 'idle' || status !== null) return
    // L'utilisateur a choisi un autre scan dans le sélecteur : on n'écrase pas.
    if (scanId.trim() !== id) return
    autoStartedRef.current = id
    void start(id)
  }, [autoLoad, runId, phase, status, scanId])

  /**
   * Auto-détection (repli quand l'URL ne fournit pas de scanId) : on ouvre
   * automatiquement ce qui demande une action, dans cet ordre de priorité —
   *   1. une analyse déjà lancée mais pas terminée (on retrouve la page),
   *   2. un scan TERMINATED qui n'a pas encore de rapport (on le lance).
   * Si tout est déjà analysé, le sélecteur manuel reste visible.
   * Ne s'exécute qu'une fois : l'utilisateur reprend la main ensuite.
   */
  useEffect(() => {
    if (runId) return // l'URL a la priorité
    if (autoDetectDoneRef.current) return
    if (scanId) return // déjà une sélection (manuelles ou héritée)
    if (phase !== 'idle' || status !== null) return
    if (scansLoading || scans.length === 0) return

    autoDetectDoneRef.current = true
    void (async () => {
      let byScan = new Map<string, string>()
      try {
        const existing = await listReports()
        byScan = new Map(existing.map((r) => [r.scanId, r.status]))
      } catch {
        // Historique inaccessible : on ne bloque pas, on se rabat sur le sélecteur.
      }

      const byDate = (a: ScanSummaryView, b: ScanSummaryView) =>
        (b.scanDate ?? '').localeCompare(a.scanDate ?? '')

      const running = scans
        .filter((s) => {
          const st = byScan.get(s.scanId)
          return st === 'IN_PROGRESS' || st === 'PENDING'
        })
        .sort(byDate)

      const fresh = scans
        .filter((s) => s.status === 'TERMINATED' && !byScan.has(s.scanId))
        .sort(byDate)

      const target = running[0] ?? fresh[0]
      if (!target) return // tout est analysé : le sélecteur prend le relais

      resetToIdle(target.scanId)
      autoStartedRef.current = target.scanId
      void start(target.scanId)
    })()
  }, [runId, scanId, phase, status, scans, scansLoading])

  // Reprise après rafraîchissement du jeton : l'hôte a reçu authRequired,
  // appelé update({ authToken }) et l'analyse repart d'où elle en était.
  useEffect(() => {
    if (!authFailedRef.current || !authToken) return
    authFailedRef.current = false
    setError(null)
    setStep(0)
    setPhase('idle')
    if (scanId) {
      autoStartedRef.current = scanId
      void start()
    }
  }, [authToken])

  const handlePdfAction = async () => {
    if (pdfState === 'ready') {
      try {
        await downloadPdf(scanId)
      } catch (e) {
        noteAuthFailure(e)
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
      noteAuthFailure(e)
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const rootClass = embedded ? 'dg-ai-page dg-ai-page--embed' : 'dg-ai-page'

  // --- Aucun scan choisi : accueil qui liste les scans du module scan ---
  const hasScan = Boolean(scanId && scanId.trim())
  if (!hasScan) {
    return (
      <div className={rootClass}>
        <div className="app">
          <main className="container">
            <div className="no-scan">
              <span className="kicker">
                <IconShield size={14} />
                Module IA
              </span>
              <h1 className="no-scan-title" id="hero-scan-picker-label">
                Choisissez une analyse à expliquer
              </h1>
              <p className="no-scan-text">
                La liste ci-dessous provient directement du module scan : image, scanner et
                statut de chaque scan. Choisissez-en un, puis lancez l'analyse IA pour obtenir
                les explications, les impacts et les correctifs.
              </p>

              <div className="no-scan-picker">
                <ScanPicker
                  scans={scans}
                  loading={scansLoading}
                  error={scansError}
                  selectedId={null}
                  onSelect={selectScan}
                  onRefresh={() => void loadScans()}
                  labelledBy="hero-scan-picker-label"
                />
              </div>

              {onBackToProjects && (
                <button className="btn btn-ghost btn-sm" onClick={() => onBackToProjects()}>
                  Retour aux projets
                </button>
              )}
            </div>
          </main>
        </div>
      </div>
    )
  }

  const running = phase === 'starting' || phase === 'analyzing'
  const loadingReport =
    running && status !== null && TERMINAL.has(status) && report === null && step >= 3
  const phaseBadge =
    phase === 'analyzing' ? STATUS_LABEL[status ?? ''] ?? PHASE_LABEL[phase] : PHASE_LABEL[phase]

  return (
    <div className={rootClass}>
      <div className="app">
        <main className="container">
          <div className="page-status">
            <span
              className={`phase-pill phase--${phase}`}
              role="status"
              aria-live="polite"
              aria-label={`État : ${phaseBadge}`}
            >
              <span className={`led ${running ? 'led--live' : ''}`} aria-hidden="true" />
              <span aria-hidden="true">{phaseBadge}</span>
            </span>
          </div>

          <ControlPanel
            scans={scans}
            scansLoading={scansLoading}
            scansError={scansError}
            scanId={scanId}
            running={running}
            ready={phase === 'ready'}
            pdfState={pdfState}
            onRefreshScans={() => void loadScans()}
            onScanChange={selectScan}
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
            <ReportView
              report={report}
              pdfState={pdfState}
              onPdfAction={() => void handlePdfAction()}
              onOpenScan={onOpenScan ? () => onOpenScan(scanId) : undefined}
            />
          )}

          {report && <ChatPanel scanId={scanId} />}
        </main>
      </div>
    </div>
  )
}
