import { useState } from 'react'
import type { ReportView } from '../types'
import { IconAlert, IconBox, IconCheck, IconClock, IconDownload, IconRadar } from './Icons'
import { STATUS_LABEL } from './ProgressPanel'
import VulnerabilityCard from './VulnerabilityCard'

type SeverityFilter = 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'

const SEVERITIES: SeverityFilter[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
const SEV_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

export interface ReportViewProps {
  report: ReportView
  pdfState: 'idle' | 'generating' | 'ready'
  onPdfAction: () => void
  /** Demande à l'hôte d'ouvrir le résultat brut de l'analyse. */
  onOpenScan?: () => void
}

export default function ReportPanel({ report, pdfState, onPdfAction, onOpenScan }: ReportViewProps) {
  const [filter, setFilter] = useState<SeverityFilter>('ALL')

  const counts = report.vulnerabilities.reduce(
    (acc, v) => {
      acc[v.severity] = (acc[v.severity] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const total = report.vulnerabilities.length
  const aiCount = report.vulnerabilities.filter((v) => v.aiGenerated).length
  const fixCount = report.vulnerabilities.filter((v) => v.fixedVersion).length
  const aiPercent = total > 0 ? Math.round((aiCount / total) * 100) : 0

  const filtered =
    filter === 'ALL'
      ? report.vulnerabilities
      : report.vulnerabilities.filter((v) => v.severity === filter)

  const statusLabel = STATUS_LABEL[report.status] ?? report.status

  const pdfLabel =
    pdfState === 'generating'
      ? 'Génération…'
      : pdfState === 'ready'
        ? 'Télécharger le PDF'
        : 'Générer le PDF'

  return (
    <section className="panel report" aria-label={`Rapport ${report.scanId}`}>
      <header className="report-head">
        <div className="report-title">
          <span className="kicker">
            <IconCheck size={12} /> Rapport d'analyse
          </span>
          <div className="report-title-row">
            <h2>{report.scanId}</h2>
            <span className={`badge badge--${report.status.toLowerCase()}`}>{statusLabel}</span>
          </div>
        </div>
        <div className="report-actions">
          {onOpenScan && (
            <button className="btn btn-ghost btn-sm" onClick={onOpenScan}>
              <IconRadar size={14} />
              Voir le résultat brut
            </button>
          )}
          <button
            className="btn btn-ghost btn-sm"
            onClick={onPdfAction}
            disabled={pdfState === 'generating'}
          >
            <IconDownload size={14} />
            {pdfLabel}
          </button>
        </div>
      </header>

      <ul className="meta">
        <li>
          <span className="kicker">
            <IconBox size={12} /> Image
          </span>
          <span className="meta-value">{report.image ?? 'N/A'}</span>
        </li>
        <li>
          <span className="kicker">
            <IconRadar size={12} /> Scanner
          </span>
          <span className="meta-value">{report.scannerVersion ?? 'N/A'}</span>
        </li>
        <li>
          <span className="kicker">
            <IconClock size={12} /> Date du scan
          </span>
          <span className="meta-value">{report.scanDate ?? 'N/A'}</span>
        </li>
      </ul>

      {report.errorMessage && (
        <p className="alert-line" role="status">
          <IconAlert size={14} />
          {report.errorMessage}
        </p>
      )}

      <div className="stats">
        <div className="stat">
          <strong className="stat-num">{total}</strong>
          <span className="stat-label">Vulnérabilités</span>
        </div>
        <div className="stat stat--ai">
          <strong className="stat-num">
            {aiCount}
            <span className="stat-den">/{total}</span>
          </strong>
          <span className="stat-label">Analyse IA · {aiPercent}%</span>
        </div>
        <div className="stat stat--fix">
          <strong className="stat-num">{fixCount}</strong>
          <span className="stat-label">Correctifs dispo.</span>
        </div>
        {SEV_ORDER.map((sev) =>
          counts[sev] ? (
            <div key={sev} className={`stat stat-sev sev-${sev.toLowerCase()}`}>
              <strong className="stat-num">{counts[sev]}</strong>
              <span className="stat-label">{sev}</span>
            </div>
          ) : null,
        )}
      </div>

      <div className="sev-bar-block">
        <div
          className="sev-bar"
          role="img"
          aria-label={`Répartition : ${SEV_ORDER.map(
            (s) => `${s} ${counts[s] ?? 0}`,
          ).join(', ')}`}
        >
          {SEV_ORDER.map((sev) =>
            counts[sev] ? (
              <span
                key={sev}
                className={`sev-seg sev-${sev.toLowerCase()}`}
                style={{ flexBasis: `${((counts[sev] / total) * 100).toFixed(1)}%` }}
              >
                {counts[sev]}
              </span>
            ) : null,
          )}
        </div>
        <ul className="sev-legend">
          {SEV_ORDER.map((sev) =>
            counts[sev] ? (
              <li key={sev} className={`sev-${sev.toLowerCase()}`}>
                <i aria-hidden="true" />
                {sev}
                <span className="legend-count">
                  {counts[sev]} · {Math.round((counts[sev] / total) * 100)}%
                </span>
              </li>
            ) : null,
          )}
        </ul>
      </div>

      <div className="legend-line">
        <span className="legend-scanner">
          <i aria-hidden="true" /> Données du scanner
        </span>
        <span className="legend-ai">
          <i aria-hidden="true" /> Interprétation IA (générée)
        </span>
      </div>

      <div className="filters" role="group" aria-label="Filtrer par sévérité">
        {SEVERITIES.map((s) => {
          const active = filter === s
          const count = s === 'ALL' ? total : (counts[s] ?? 0)
          return (
            <button
              key={s}
              className={`chip ${s !== 'ALL' ? `sev-${s.toLowerCase()}` : ''} ${active ? 'chip-on' : ''}`}
              onClick={() => setFilter(s)}
              disabled={s !== 'ALL' && count === 0}
              aria-pressed={active}
            >
              {s === 'ALL' ? 'Toutes' : s}
              <span className="chip-count">{count}</span>
            </button>
          )
        })}
      </div>

      <p className="result-count" role="status">
        {filtered.length === 0
          ? 'Aucune vulnérabilité pour ce filtre.'
          : `${filtered.length} vulnérabilité${filtered.length > 1 ? 's' : ''} affichée${
              filtered.length > 1 ? 's' : ''
            }${filter !== 'ALL' ? ` sur ${total}` : ''}`}
      </p>

      <div className="vuln-list">
        {filtered.map((v, i) => (
          <VulnerabilityCard key={`${v.cveId}-${v.packageName ?? ''}`} vuln={v} index={i} />
        ))}
      </div>
    </section>
  )
}
