import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listReports, UnauthorizedError } from './api'
import {
  IconAlert,
  IconBox,
  IconCheck,
  IconDoc,
  IconRefresh,
  IconShield,
} from './components/Icons'
import type { ReportSummaryView } from './types'

/** Statuts d'analyse -> ton visuel (mêmes codes que ProgressPanel). */
const STATUS_LABEL: Record<string, string> = {
  PENDING: 'En attente',
  IN_PROGRESS: 'Analyse en cours',
  COMPLETED: 'Terminé',
  PARTIAL: 'Partiel',
  FAILED: 'Échec',
}

function statusTone(status: string): 'ok' | 'danger' | 'warn' | 'muted' {
  if (status === 'COMPLETED') return 'ok'
  if (status === 'FAILED') return 'danger'
  if (status === 'IN_PROGRESS' || status === 'PENDING' || status === 'PARTIAL') return 'warn'
  return 'muted'
}

function formatDate(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Page « mes rapports » : historique des rapports générés par le module
 * analysis, du plus récent au plus ancien. Chaque ligne rappelle l'image
 * scannée, le scan associé et l'état, et ouvre le rapport complet.
 *
 * C'est le retour arrière de l'utilisateur : il n'a pas besoin de repasser
 * par le module scan pour retrouver un rapport déjà produit.
 */
export default function ReportsListPage() {
  const navigate = useNavigate()
  const [reports, setReports] = useState<ReportSummaryView[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setReports(await listReports())
    } catch (e) {
      if (e instanceof UnauthorizedError) {
        setError(e.message)
      } else {
        setError(e instanceof Error ? e.message : String(e))
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const open = (scanId: string) => navigate(`/analyse?scanId=${encodeURIComponent(scanId)}`)

  const count = reports.length
  const summary = loading
    ? 'Chargement des rapports…'
    : error
      ? 'Historique indisponible'
      : `${count} rapport${count > 1 ? 's' : ''}`

  return (
    <div className="dg-ai-page">
      <div className="app">
        <main className="container">
          <div className="no-scan">
            <span className="kicker">
              <IconShield size={14} />
              Module IA — historique
            </span>
            <h1 className="no-scan-title">Mes rapports</h1>
            <p className="no-scan-text">
              Les rapports déjà générés par le module analysis, du plus récent au plus ancien.
              Ouvrez-en un pour le relire, le télécharger en PDF ou discuter avec l'assistant.
            </p>

            <div className="scan-picker">
              <div className="scan-picker-bar">
                <span className="scan-picker-count" role="status" aria-atomic="true">
                  {error && <IconAlert size={13} aria-hidden="true" />}
                  {summary}
                </span>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => void load()}
                  disabled={loading}
                  aria-label="Actualiser la liste des rapports"
                >
                  <IconRefresh size={13} />
                  Actualiser
                </button>
              </div>

              {error && (
                <p className="scan-picker-error" role="alert">
                  <IconAlert size={14} />
                  <span>{error}</span>
                </p>
              )}

              {!error && loading && count === 0 && (
                <ul className="scan-list scan-list--skeleton" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <li key={i} className="scan-row scan-row--skeleton">
                      <span className="scan-skel scan-skel--id" />
                      <span className="scan-skel scan-skel--meta" />
                    </li>
                  ))}
                </ul>
              )}

              {!error && !loading && count === 0 && (
                <p className="scan-picker-empty">
                  Aucun rapport pour l'instant. Lancez une analyse depuis la page{' '}
                  <strong>Analyse</strong> — il apparaîtra ici dès sa génération.
                </p>
              )}

              {count > 0 && (
                <ul className="scan-list" aria-busy={loading}>
                  {reports.map((report) => {
                    const tone = statusTone(report.status)
                    return (
                      <li key={report.scanId} className="scan-row">
                        <span className={`scan-row-dot scan-row-dot--${tone}`} aria-hidden="true" />

                        <span className="scan-row-main">
                          <span className="scan-row-id">{report.scanId}</span>
                          <span className="scan-row-image">
                            {report.image ?? 'image inconnue'}
                          </span>
                        </span>

                        <span className="scan-row-meta">
                          <span className="scan-row-scanner">
                            <IconBox size={12} aria-hidden="true" />{' '}
                            {report.vulnerabilityCount} vulnérabilité
                            {report.vulnerabilityCount > 1 ? 's' : ''}
                          </span>
                          <span className="scan-row-date">{formatDate(report.createdAt)}</span>
                        </span>

                        <span className={`scan-badge scan-badge--${tone}`}>
                          {tone === 'ok' && <IconCheck size={12} aria-hidden="true" />}
                          {tone === 'danger' && <IconAlert size={12} aria-hidden="true" />}
                          {STATUS_LABEL[report.status] ?? report.status}
                        </span>

                        <span className="scan-row-check">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => open(report.scanId)}
                            aria-label={`Ouvrir le rapport du scan ${report.scanId}`}
                          >
                            <IconDoc size={13} aria-hidden="true" />
                            Ouvrir
                          </button>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
