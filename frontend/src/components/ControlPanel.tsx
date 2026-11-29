import { IconDownload, IconPlay } from './Icons'

export interface ControlPanelProps {
  scanId: string
  onScanIdChange: (value: string) => void
  running: boolean
  ready: boolean
  pdfState: 'idle' | 'generating' | 'ready'
  onAnalyze: () => void
  onPdfAction: () => void
}

export default function ControlPanel({
  scanId,
  onScanIdChange,
  running,
  ready,
  pdfState,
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
          <label className="kicker" htmlFor="scan-id">
            Scan ID
          </label>
          <div className={`input-shell ${running ? 'is-locked' : ''}`}>
            <span className="input-prefix" aria-hidden="true">
              {'>'}
            </span>
            <input
              id="scan-id"
              value={scanId}
              onChange={(e) => onScanIdChange(e.target.value)}
              placeholder="scan-001"
              disabled={running}
              spellCheck={false}
              autoComplete="off"
              aria-describedby="scan-id-hint"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canAnalyze) onAnalyze()
              }}
            />
            {running && <span className="input-lock">verrouillé</span>}
          </div>
          <p className="hint" id="scan-id-hint">
            Entrée pour lancer · identifiant fourni par le module scan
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
