import { IconPlay, IconTerminal } from './Icons'

export interface EmptyStateProps {
  scanId: string
  onAnalyze: () => void
}

export default function EmptyState({ scanId, onAnalyze }: EmptyStateProps) {
  return (
    <section className="panel empty" aria-label="Prêt à analyser">
      <div className="window-bar" aria-hidden="true">
        <span className="window-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="window-title">
          <IconTerminal size={13} />
          devguard — analysis
        </span>
      </div>
      <div className="terminal-body">
        <p className="term-line">
          <span className="prompt">$</span> devguard analyze <span className="flag">--scan</span>{' '}
          <span className="value">{scanId || 'scan-001'}</span>
        </p>
        <p className="term-line term-muted">
          <span className="comment">#</span> Le scanner détecte, l'IA explique.
        </p>
        <p className="term-line">
          <span className="prompt">$</span>{' '}
          <span className="cursor" aria-hidden="true" />
        </p>
        <div className="empty-copy">
          <h2>Prêt à analyser</h2>
          <p>
            Entrez un <strong>Scan ID</strong> puis lancez l'analyse. Le module scan fournit les
            findings, l'IA produit <em>explication</em>, <em>impact</em> et{' '}
            <em>recommandation</em> — le tout réuni dans un rapport consultable et exportable en
            PDF.
          </p>
          <button className="btn btn-primary" onClick={onAnalyze}>
            <IconPlay size={15} />
            Lancer l’analyse
          </button>
        </div>
      </div>
    </section>
  )
}
