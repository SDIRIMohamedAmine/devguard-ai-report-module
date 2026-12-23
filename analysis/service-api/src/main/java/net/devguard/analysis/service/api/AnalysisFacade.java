package net.devguard.analysis.service.api;

import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportSummaryView;
import net.devguard.analysis.service.api.dto.ReportView;
import net.devguard.analysis.service.api.dto.ScanSummaryView;

import java.util.List;
import java.util.Optional;

/**
 * Façade publiée du module analysis.
 * Indépendante de REST et gRPC.
 *
 * <p>Chaque methode qui touche a un rapport porte l'identifiant de
 * l'appelant ({@code userId}). {@code null} signifie « aucune identite
 * disponible » — filtre JWT desactive, canal gRPC interne — et dans ce cas
 * le controle d'acces est sans effet. Sinon seuls les rapports dont
 * {@code userId} est egal a l'appelant sont visibles.</p>
 */
public interface AnalysisFacade {

    /**
     * Asynchrone : accuse réception, le traitement continue en arrière-plan.
     * Idempotent sur scanId.
     * Scan introuvable, ou rapport appartenant a un autre utilisateur
     * -> IllegalArgumentException (traduit 404 par REST).
     */
    AnalysisStatusView requestAnalysis(String scanId, String userId);

    /**
     * Catalogue des scans connus du module scan : alimente le sélecteur de
     * l'interface (choix au lieu d'un identifiant tapé).
     * Module injoignable ou jeton refusé -&gt; IllegalStateException.
     * Restreint aux scans de {@code userId} : sans utilisateur, la liste est
     * vide, le module scan ne servant que les scans de leur propriétaire.
     */
    List<ScanSummaryView> listScans(String userId);

    /** Lecture synchrone de l'état en base. */
    Optional<AnalysisStatusView> getStatus(String scanId, String userId);

      Optional<ReportView> getReport(String scanId, String userId);

      /**
       * Historique des rapports generes (page « mes rapports »), du plus
       * recent au plus ancien, restreint a l'appelant. Alimente le retour
       * arriere utilisateur : quels scans ont deja un rapport.
       */
      List<ReportSummaryView> listReports(String userId);

    /** PDF : généré en arrière-plan puis mis en cache, jamais dans le fil HTTP. */
    PdfStatusView requestReportPdf(String scanId, String userId);

    Optional<PdfDocumentView> getReportPdf(String scanId, String userId);
}
