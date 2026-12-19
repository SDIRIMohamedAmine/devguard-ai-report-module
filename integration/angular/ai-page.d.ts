/**
 * Déclarations TypeScript du bundle `ai-page.js` livré par le module B.
 * À placer À CÔTÉ du bundle : src/assets/devguard/ai-page.d.ts
 * (TypeScript résout automatiquement la déclaration associée au fichier .js).
 */
export interface AiAdvisorPageProps {
  /** Identifiant d'analyse lu par l'hôte depuis la route `:runId`. */
  runId?: string;
  /** URL de base de l'API analysis (vide = appels relatifs, même origine). */
  apiBase?: string;
  /** Jeton de session de l'utilisateur, transmis en `Authorization: Bearer`. */
  authToken?: string;
  /** true dans le shell hôte : désactive la hauteur 100vh de la page. */
  embedded?: boolean;
  /**
   * Charge le rapport dès le montage, sans clic sur « Lancer l'analyse ».
   * Défaut false. Utile pour le flux « Explain with AI ».
   */
  autoLoad?: boolean;
  /** L'utilisateur veut ouvrir le résultat brut de cette analyse. */
  onOpenScan?: (runId: string) => void;
  /** Un rapport a été généré (pour rafraîchir badges/historique). */
  onReportReady?: (runId: string) => void;
  /** L'utilisateur veut revenir à la liste des projets. */
  onBackToProjects?: () => void;
  /**
   * Une requête a répondu 401 : rafraîchir le jeton puis `handle.update({ authToken })`.
   * L'événement DOM `authRequired` est émis dans tous les cas.
   */
  onUnauthorized?: () => void;
}

/** Noms des événements DOM émis par la page (`CustomEvent`, bubbles + composed). */
export declare const AI_PAGE_EVENTS: string[];

export interface AiPageHandle {
  /** Ré-applique les props après un changement d'entrée (`:runId`). */
  update(props: AiAdvisorPageProps): void;
  /** Détruit la page (appelé par `ngOnDestroy`). */
  unmount(): void;
}

/**
 * Monte la page React dans le conteneur donné. Une seule fois par vie du
 * composant Angular : `update()` ensuite, `unmount()` à la destruction.
 */
export declare function mountAiPage(
  container: HTMLElement,
  props?: AiAdvisorPageProps,
): AiPageHandle;
