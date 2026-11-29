import { IconCheck } from './Icons'

export const STATUS_LABEL: Record<string, string> = {
  PENDING: 'En attente',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
  PARTIAL: 'Partiel',
  FAILED: 'Échec',
}

const STEPS = ['Requête', 'Scan & findings', 'Analyse IA', 'Rapport']

export interface ProgressPanelProps {
  status: string | null
  step: number
  elapsed: number
}

export default function ProgressPanel({ status, step, elapsed }: ProgressPanelProps) {
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <section className="panel progress-card scanlines" aria-busy="true" aria-label="Progression de l'analyse">
      <div className="scan-beam" aria-hidden="true" />
      <ol className="steps">
        {STEPS.map((label, i) => {
          const state = i < step ? 'done' : i === step ? 'active' : 'todo'
          return (
            <li key={label} className={`step step--${state}`} aria-current={state === 'active' ? 'step' : undefined}>
              <span className="step-dot">
                {state === 'done' ? <IconCheck size={13} /> : i + 1}
              </span>
              <span className="step-label">{label}</span>
            </li>
          )
        })}
      </ol>
      <div className="progress-foot">
        <p className="progress-status" role="status">
          <span className="led led--live" aria-hidden="true" />
          {STATUS_LABEL[status ?? ''] ?? status ?? 'Démarrage…'}
        </p>
        <p className="progress-timer">
          <span className="kicker">Temps</span>
          <span className="timer-value">
            {mm}:{ss}
          </span>
        </p>
      </div>
    </section>
  )
}
