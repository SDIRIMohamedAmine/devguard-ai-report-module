import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { ScanSummaryView } from '../types'
import { IconAlert, IconCheck, IconRefresh } from './Icons'

export interface ScanPickerProps {
  /** Catalogue renvoyé par le module scan. */
  scans: ScanSummaryView[]
  loading: boolean
  error: string | null
  /** Identifiant sélectionné (null = rien de choisi). */
  selectedId: string | null
  /** Analyse en cours : le sélecteur se verrouille. */
  disabled?: boolean
  onSelect: (scan: ScanSummaryView) => void
  onRefresh: () => void
  /** Id de l'élément qui donne son nom accessible au radiogroup. */
  labelledBy: string
}

const STATUS_LABEL: Record<string, string> = {
  TERMINATED: 'Terminé',
  FAILED: 'Échec',
  IN_PROGRESS: 'En cours',
  PENDING: 'En attente',
  SCANNING: 'Scan en cours',
}

function statusTone(status: string): 'ok' | 'danger' | 'warn' | 'muted' {
  if (status === 'TERMINATED') return 'ok'
  if (status === 'FAILED') return 'danger'
  if (status === 'IN_PROGRESS' || status === 'SCANNING' || status === 'PENDING') return 'warn'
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
 * Sélecteur de scans (radiogroup clavier : ↑ ↓ Home End, Entrée/Espace choisi).
 * Statut toujours doublé d'un libellé texte (jamais la couleur seule) et
 * compteur en `role="status"` : règles accessibilité du design system.
 */
export default function ScanPicker({
  scans,
  loading,
  error,
  selectedId,
  disabled = false,
  onSelect,
  onRefresh,
  labelledBy,
}: ScanPickerProps) {
  const rowRefs = useRef<(HTMLLIElement | null)[]>([])
  const selectedIndex = scans.findIndex((s) => s.scanId === selectedId)
  const [activeIndex, setActiveIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0)

  // La sélection change de l'extérieur (runId de l'hôte) : le focus suit.
  useEffect(() => {
    if (selectedIndex >= 0) setActiveIndex(selectedIndex)
  }, [selectedIndex])

  // Le catalogue s'agrandit au-delà de l'index courant : on revient dedans.
  useEffect(() => {
    if (activeIndex > scans.length - 1) setActiveIndex(Math.max(0, scans.length - 1))
  }, [activeIndex, scans.length])

  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>, index: number) => {
    if (disabled) return
    let next: number | null = null
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = Math.min(index + 1, scans.length - 1)
        break
      case 'ArrowUp':
      case 'ArrowLeft':
        next = Math.max(index - 1, 0)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = scans.length - 1
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        onSelect(scans[index])
        return
      default:
        return
    }
    event.preventDefault()
    setActiveIndex(next)
    rowRefs.current[next]?.focus()
  }

  const count = scans.length
  const summary = loading
    ? 'Chargement des scans…'
    : error
      ? 'Catalogue indisponible'
      : `${count} scan${count > 1 ? 's' : ''} disponible${count > 1 ? 's' : ''}`

  return (
    <div className={`scan-picker${loading ? ' is-loading' : ''}`}>
      <div className="scan-picker-bar">
        <span className="scan-picker-count" role="status" aria-atomic="true">
          {error && <IconAlert size={13} aria-hidden="true" />}
          {summary}
        </span>
        <button
          type="button"
          className="btn-text"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Actualiser la liste des scans"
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
          <li className="scan-row scan-row--skeleton">
            <span className="scan-skel scan-skel--id" />
            <span className="scan-skel scan-skel--meta" />
          </li>
          <li className="scan-row scan-row--skeleton">
            <span className="scan-skel scan-skel--id" />
            <span className="scan-skel scan-skel--meta" />
          </li>
          <li className="scan-row scan-row--skeleton">
            <span className="scan-skel scan-skel--id" />
            <span className="scan-skel scan-skel--meta" />
          </li>
        </ul>
      )}

      {!error && !loading && count === 0 && (
        <p className="scan-picker-empty">
          Aucun scan renvoyé par le module scan. Actualisez, ou vérifiez que le module est
          démarré.
        </p>
      )}

      {count > 0 && (
        <ul
          className="scan-list"
          role="radiogroup"
          aria-labelledby={labelledBy}
          aria-busy={loading}
          aria-disabled={disabled || undefined}
        >
          {scans.map((scan, index) => {
            const selected = scan.scanId === selectedId
            const tone = statusTone(scan.status)
            return (
              <li
                key={scan.scanId}
                ref={(el) => {
                  rowRefs.current[index] = el
                }}
                role="radio"
                aria-checked={selected}
                aria-disabled={disabled || undefined}
                tabIndex={index === activeIndex ? 0 : -1}
                className={`scan-row${selected ? ' is-selected' : ''}${disabled ? ' is-locked' : ''}`}
                onClick={() => {
                  if (disabled) return
                  setActiveIndex(index)
                  onSelect(scan)
                }}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className={`scan-row-dot scan-row-dot--${tone}`} aria-hidden="true" />

                <span className="scan-row-main">
                  <span className="scan-row-id">{scan.scanId}</span>
                  <span className="scan-row-image">{scan.image ?? 'image inconnue'}</span>
                </span>

                <span className="scan-row-meta">
                  <span className="scan-row-scanner">
                    {scan.scannerVersion ?? 'scanner non renseigné'}
                  </span>
                  <span className="scan-row-date">{formatDate(scan.scanDate)}</span>
                </span>

                <span className={`scan-badge scan-badge--${tone}`}>
                  {tone === 'ok' && <IconCheck size={12} aria-hidden="true" />}
                  {tone === 'danger' && <IconAlert size={12} aria-hidden="true" />}
                  {STATUS_LABEL[scan.status] ?? scan.status}
                </span>

                <span className="scan-row-check" aria-hidden="true">
                  {selected && <IconCheck size={14} />}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
