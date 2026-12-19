import type { ScanSummaryView } from '../types'
import { IconDownload, IconPlay } from './Icons'
import ScanPicker from './ScanPicker'

export interface ControlPanelProps {
  scans: ScanSummaryView[]
  scansLoading: boolean
  scansError: string | null
  scanId: string
  running: boolean
  ready: boolean
  pdfState: 'idle' | 'generating' | 'ready'
  onRefreshScans: () => void
  onScanChange: (scan: ScanSummaryView) => void
  onAnalyze: () => void
  onPdfAction: () => void
}

export default function ControlPanel({
  scans,
  scansLoading,
  scansError,
  scanId,
  running,
  ready,
  pdfState,
  onRefreshScans,
  onScanChange,
  onAnalyze,
  onPdfAction,
}: ControlPanelProps) {
  const canAnalyze = !running && scanId.trim().length > 0

  const pdfLabel =
    pdfState === 'generating'
      ? 'Génération du PDF…'
      : pdfState === 'ready'
        ? 'Télécharger le PDF'
        : 'Générer le PDF'

  return (
    <section className="panel controls" aria-label="Commandes d'analyse">
      <div className="controls-grid">
        <div className="field">
          <div className="field-head">
            <span className="kicker" id="scan-picker-label">
              Scan à analyser
            </span>
            <span className="field-current" aria-hidden="true">
              {scanId ? `> ${scanId}` : '> aucun scan choisi'}
            </span>
          </div>

          <ScanPicker
            scans={scans}
            loading={scansLoading}
            error={scansError}
            selectedId={scanId || null}
            disabled={running}
            onSelect={onScanChange}
            onRefresh={onRefreshScans}
            labelledBy="scan-picker-label"
          />

          <p className="hint">
            {running
              ? 'Analyse en cours — le sélecteur est verrouillé'
              : 'Choisissez un scan du module scan, puis lancez l’analyse'}
          </p>
        </div>

        <div className="controls-actions">
          <button className="btn btn-primary" onClick={onAnalyze} disabled={!canAnalyze}>
            <IconPlay size={15} />
            {running ? 'Analyse en cours…' : 'Lancer l’analyse'}
          </button>

          {ready && (
            <button
              className="btn btn-ghost"
              onClick={onPdfAction}
              disabled={pdfState === 'generating'}
            >
              <IconDownload size={15} />
              {pdfLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
