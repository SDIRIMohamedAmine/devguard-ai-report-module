import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  mountAiPage,
  type AiAdvisorPageProps,
  type AiPageHandle,
} from '../../assets/devguard/ai-page.js';

/**
 * Wrapper Angular de la page React du module B.
 *
 * Ce composant ne contient NI le header, NI la sidebar, NI le footer, NI de
 * <router-outlet> : il ne remplit que la zone principale. Toute la feuille de
 * styles React est chargée globalement (angular.json), jamais via styleUrls
 * (Angular réécrirait les sélecteurs en `_ngcontent`, que les noeuds créés par
 * React ne portent pas).
 *
 * Entrées :
 *   - `runId` (optionnel) : force une analyse. S'il est omis, le paramètre de
 *     route `:runId` est utilisé (`/ai`, `/ai/12`).
 *   - `apiBase` (optionnel) : URL de base de l'API analysis, ex.
 *     `http://100.103.179.38:8080`. Vide = même origine que le shell.
 *   - `authToken` (optionnel) : jeton de session de l'utilisateur, lu dans
 *     votre service d'authentification partagé. Jeton brut, sans « Bearer ».
 *   - `autoLoad` (optionnel, défaut false) : charge le rapport sans clic.
 *
 * Sorties : openScan(runId), reportReady(runId), backToProjects(),
 * authRequired() — cette dernière signale un 401 : rafraîchissez le jeton puis
 * passez-le via `authToken` (le composant remonte l'entrée à la page).
 */
@Component({
  selector: 'app-ai-page',
  standalone: true,
  template: `<div #host class="ai-page-host"></div>`,
  styles: [
    `
      :host {
        display: block;
        min-height: 0;
      }
      .ai-page-host {
        min-height: 0;
      }
    `,
  ],
})
export class AiAdvisorPageComponent implements AfterViewInit, OnChanges, OnDestroy {
  /** Analyse à expliquer. Prioritaire sur le paramètre de route `:runId`. */
  @Input() runId?: string;

  /** URL de base de l'API analysis (vide = même origine que le shell). */
  @Input() apiBase?: string;

  /** Jeton de session lu dans votre service d'authentification partagé. */
  @Input() authToken?: string;

  /** Charge le rapport dès le montage, sans clic (défaut false). */
  @Input() autoLoad?: boolean;

  /** L'utilisateur veut ouvrir le résultat brut de cette analyse. */
  @Output() readonly openScan = new EventEmitter<string>();

  /** Un rapport a été généré (rafraîchissement des badges/historique). */
  @Output() readonly reportReady = new EventEmitter<string>();

  /** L'utilisateur veut revenir à la liste des projets. */
  @Output() readonly backToProjects = new EventEmitter<void>();

  /** Une requête a répondu 401 : rafraîchir le jeton puis mettre à jour `authToken`. */
  @Output() readonly authRequired = new EventEmitter<void>();

  @ViewChild('host', { static: true })
  private readonly hostRef!: ElementRef<HTMLElement>;

  private handle?: AiPageHandle;
  private routeRunId?: string;

  constructor(
    private readonly zone: NgZone,
    private readonly route: ActivatedRoute,
  ) {
    this.route.paramMap.subscribe((params) => {
      this.routeRunId = params.get('runId') ?? undefined;
      this.sync();
    });
  }

  ngAfterViewInit(): void {
    this.handle = mountAiPage(this.hostRef.nativeElement, this.props());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['runId'] || changes['apiBase'] || changes['authToken'] || changes['autoLoad']) {
      this.sync();
    }
  }

  ngOnDestroy(): void {
    this.handle?.unmount();
    this.handle = undefined;
  }

  /** À appeler quand une entrée change (ex. `*ngIf` autour du composant). */
  sync(): void {
    if (!this.handle) {
      return;
    }
    this.handle.update(this.props());
  }

  private props(): AiAdvisorPageProps {
    return {
      runId: this.runId ?? this.routeRunId,
      apiBase: this.apiBase ?? '',
      authToken: this.authToken,
      embedded: true,
      autoLoad: this.autoLoad,
      // React met à jour le DOM hors de la zone Angular : on re-rentre dedans
      // pour que les outputs déclenchent une détection de changement.
      onOpenScan: (runId: string) => this.zone.run(() => this.openScan.emit(runId)),
      onReportReady: (runId: string) => this.zone.run(() => this.reportReady.emit(runId)),
      onBackToProjects: () => this.zone.run(() => this.backToProjects.emit()),
      onUnauthorized: () => this.zone.run(() => this.authRequired.emit()),
    };
  }
}
