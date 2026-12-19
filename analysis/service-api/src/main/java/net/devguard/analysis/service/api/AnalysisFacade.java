package net.devguard.analysis.service.api;

import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportView;
import net.devguard.analysis.service.api.dto.ScanSummaryView;

import java.util.List;
import java.util.Optional;

/**
 * Façade publiée du module analysis.
 * Indépendante de REST et gRPC.
 */
public interface AnalysisFacade {

    /**
     * Asynchrone : accuse réception, le traitement continue en arrière-plan.
     * Idempotent sur scanId.
     */
    AnalysisStatusView requestAnalysis(String scanId);

    /**
     * Catalogue des scans connus du module scan : alimente le sélecteur de
     * l'interface (choix au lieu d'un identifiant tapé).
     * Module scan injoignable ou jeton refusé -> IllegalStateException.
     */
    List<ScanSummaryView> listScans();

    /** Lecture synchrone de l'état en base. */
    Optional<AnalysisStatusView> getStatus(String scanId);

    Optional<ReportView> getReport(String scanId);

    /** PDF : généré en arrière-plan puis mis en cache, jamais dans le fil HTTP. */
    PdfStatusView requestReportPdf(String scanId);

    Optional<PdfDocumentView> getReportPdf(String scanId);
}
