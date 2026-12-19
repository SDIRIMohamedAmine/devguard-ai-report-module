import { createRoot, type Root } from 'react-dom/client'
import AiAdvisorPage, { type AiAdvisorPageProps } from './AiAdvisorPage'
import './page.css'

export type { AiAdvisorPageProps }

export interface AiPageHandle {
  /** Ré-applique les props après un changement d'entrée (`:runId`). */
  update(props: AiAdvisorPageProps): void
  /** Détruit la page (appelé par `ngOnDestroy`). */
  unmount(): void
}

/**
 * Noms des événements DOM émis par la page (CustomEvent, `bubbles` +
 * `composed`) : l'hôte peut s'y abonner sans passer de callback, ce qui est
 * le mode « chargement du bundle à l'exécution » du shell Angular.
 */
export type AiPageEventName = 'openScan' | 'reportReady' | 'backToProjects' | 'authRequired'

export const AI_PAGE_EVENTS: readonly AiPageEventName[] = [
  'openScan',
  'reportReady',
  'backToProjects',
  'authRequired',
]

function emit(container: HTMLElement, type: AiPageEventName, detail: Record<string, string>) {
  container.dispatchEvent(
    new CustomEvent(type, { detail, bubbles: true, composed: true }),
  )
}

/**
 * Relaie les quatre intentions de la page vers l'hôte :
 * événement DOM **et** callback `props` si fourni (les deux portent le même
 * signal — à écouter d'un seul côté pour éviter un double traitement).
 */
function withHostBridge(container: HTMLElement, props: AiAdvisorPageProps): AiAdvisorPageProps {
  const openScan = props.onOpenScan
  const reportReady = props.onReportReady
  const backToProjects = props.onBackToProjects
  const unauthorized = props.onUnauthorized

  return {
    ...props,
    onOpenScan: (runId: string) => {
      emit(container, 'openScan', { runId })
      openScan?.(runId)
    },
    onReportReady: (runId: string) => {
      emit(container, 'reportReady', { runId })
      reportReady?.(runId)
    },
    onBackToProjects: () => {
      emit(container, 'backToProjects', {})
      backToProjects?.()
    },
    onUnauthorized: () => {
      emit(container, 'authRequired', {})
      unauthorized?.()
    },
  }
}

/**
 * Point d'entrée du bundle livré au shell Angular de Module A.
 *
 * Deux modes d'emploi :
 *  - callback : `mountAiPage(el, { onOpenScan, ... })` (wrapper Angular) ;
 *  - événements : `mountAiPage(el, props)` puis
 *    `el.addEventListener('openScan', e => …)` (chargement à l'exécution).
 *
 * Le bundle embarque React : aucune dépendance à ajouter côté Angular.
 */
export function mountAiPage(
  container: HTMLElement,
  props: AiAdvisorPageProps = {},
): AiPageHandle {
  const root: Root = createRoot(container)
  let current: AiAdvisorPageProps = { ...props }

  const render = () => {
    root.render(<AiAdvisorPage {...withHostBridge(container, current)} />)
  }

  render()

  return {
    update(next: AiAdvisorPageProps) {
      current = { ...current, ...next }
      render()
    },
    unmount() {
      root.unmount()
    },
  }
}
