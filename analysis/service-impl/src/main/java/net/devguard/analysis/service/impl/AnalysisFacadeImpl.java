package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.ReportRenderer;
import net.devguard.analysis.infra.entity.FindingRef;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.ScanRef;
import net.devguard.analysis.infra.entity.SourceCitation;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;
import net.devguard.analysis.infra.enums.AnalysisStatus;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportView;
import net.devguard.analysis.service.api.dto.ScanSummaryView;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class AnalysisFacadeImpl implements AnalysisFacade {

    private static final Logger log = LoggerFactory.getLogger(AnalysisFacadeImpl.class);

    private final AnalysisRepository analysisRepository;
    private final ScanFacadePort scanFacade;
    private final RagOrchestrator ragOrchestrator;
    private final ReportRenderer reportRenderer;
    private final AnalysisEventPublisher eventPublisher;
    private final ExecutorService executor;
    private final AtomicBoolean shuttingDown = new AtomicBoolean(false);

    public AnalysisFacadeImpl(AnalysisRepository analysisRepository,
                              ScanFacadePort scanFacade,
                              RagOrchestrator ragOrchestrator,
                              ReportRenderer reportRenderer,
                              AnalysisEventPublisher eventPublisher) {
        this.analysisRepository = analysisRepository;
        this.scanFacade = scanFacade;
        this.ragOrchestrator = ragOrchestrator;
        this.reportRenderer = reportRenderer;
        this.eventPublisher = eventPublisher;
        this.executor = Executors.newFixedThreadPool(4, r -> {
            Thread t = new Thread(r, "analysis-worker");
            t.setDaemon(true);
            return t;
        });
    }

    @Override
    public AnalysisStatusView requestAnalysis(String scanId) {
        // Idempotence : si déjà en cours ou terminé, ne rien faire
        Optional<ReportEntity> existing = analysisRepository.findReportByScanId(scanId);
        if (existing.isPresent()) {
            ReportEntity report = existing.get();
            if (report.getStatus() != AnalysisStatus.PENDING
                    && report.getStatus() != AnalysisStatus.FAILED) {
                return toStatusView(report);
            }
        }

        // Créer/mettre à jour le rapport
        ScanFacadePort.ScanSummary summary = scanFacade.getScanSummary(scanId)
                .orElseThrow(() -> new IllegalArgumentException("Scan introuvable : " + scanId));

        ScanRef scanRef = new ScanRef(summary.image(),
                summary.scannerVersion(), summary.scanDate());

        ReportEntity report = existing.orElseGet(() -> new ReportEntity(scanId, scanRef));
        report.markInProgress();
        analysisRepository.saveReport(report);

        // La vue est figee AVANT le lancement : processAnalysis muterait
        // l'entite en arriere-plan et le statut rendu serait non deterministe.
        AnalysisStatusView view = toStatusView(report);

        // Traitement asynchrone
        executor.submit(() -> processAnalysis(scanId));

        return view;
    }

    @Override
    public List<ScanSummaryView> listScans() {
        return scanFacade.listScans().stream()
                .map(summary -> new ScanSummaryView(
                        summary.scanId(), summary.image(), summary.scannerVersion(),
                        summary.scanDate(), summary.status()))
                .toList();
    }

    // package-private pour les tests unitaires (appel synchrone)
    void processAnalysis(String scanId) {
        try {
            // Lire les findings via la façade du module scan
            List<ScanFacadePort.FindingDto> findings = scanFacade.getFindings(scanId);
            if (findings.isEmpty()) {
                ReportEntity report = analysisRepository.findReportByScanId(scanId)
                        .orElseThrow();
                report.markFailed("Aucun finding reçu du module scan");
                analysisRepository.saveReport(report);
                eventPublisher.publishAnalysisCompleted(scanId, "FAILED");
                return;
            }

            // Dédoublonner par CVE + paquet
            Map<String, FindingRef> uniqueFindings = new LinkedHashMap<>();
            for (ScanFacadePort.FindingDto dto : findings) {
                FindingRef ref = new FindingRef(
                        dto.cveId(), dto.packageName(), dto.installedVersion(),
                        dto.fixedVersion(), dto.severity(), dto.scannerDescription(),
                        dto.layerOrSource());
                uniqueFindings.putIfAbsent(ref.groupingKey(), ref);
            }

            // Analyser chaque finding
            boolean anyFailure = false;
            int successCount = 0;
            for (FindingRef finding : uniqueFindings.values()) {
                try {
                    RagOrchestrator.AnalysisResult result = ragOrchestrator.analyzeFinding(scanId, finding);
                    VulnerabilityAnalysis analysis = new VulnerabilityAnalysis(scanId, finding);
                    if (result.success()) {
                        analysis.applyGeneration(
                                result.explanation(), result.impact(), result.recommendation(),
                                result.sources(), result.contextSufficient(), result.modelUsed());
                        successCount++;
                    } else {
                        // IA-15 : finding conservé sans analyse, pas d'échec global
                        log.warn("Analyse IA échouée pour {} : {}",
                                finding.getCveId(), result.errorMessage());
                        anyFailure = true;
                    }
                    analysisRepository.saveAnalysis(analysis);
                } catch (Exception e) {
                    log.error("Erreur analyse finding {}", finding.getCveId(), e);
                    anyFailure = true;
                }
            }

            // Statut final
            ReportEntity report = analysisRepository.findReportByScanId(scanId).orElseThrow();
            if (successCount == 0) {
                report.markFailed("Aucune analyse IA n'a pu être produite");
            } else if (anyFailure) {
                report.markPartial("Certaines vulnérabilités n'ont pas pu être analysées par l'IA");
            } else {
                report.markCompleted();
            }
            analysisRepository.saveReport(report);

            String status = report.getStatus().name();
            eventPublisher.publishAnalysisCompleted(scanId, status);
            log.info("Analyse terminée pour scan {} : {} ({} findings, {} analysés)",
                    scanId, status, uniqueFindings.size(), successCount);

        } catch (Exception e) {
            log.error("Erreur fatale pendant l'analyse du scan {}", scanId, e);
            analysisRepository.findReportByScanId(scanId).ifPresent(report -> {
                report.markFailed(e.getMessage());
                analysisRepository.saveReport(report);
                eventPublisher.publishAnalysisCompleted(scanId, "FAILED");
            });
        }
    }

    @Override
    public Optional<AnalysisStatusView> getStatus(String scanId) {
        return analysisRepository.findReportByScanId(scanId).map(this::toStatusView);
    }

    @Override
    public Optional<ReportView> getReport(String scanId) {
        Optional<ReportEntity> reportOpt = analysisRepository.findReportByScanId(scanId);
        if (reportOpt.isEmpty()) {
            return Optional.empty();
        }
        ReportEntity report = reportOpt.get();
        List<VulnerabilityAnalysis> analyses = analysisRepository.findAnalysesByScanId(scanId);

        List<ReportView.VulnerabilityView> vulnerabilities = analyses.stream()
                .map(a -> new ReportView.VulnerabilityView(
                        a.getCveId(), a.getPackageName(), a.getInstalledVersion(),
                        a.getFixedVersion(),
                        a.getSeverity() != null ? a.getSeverity().name() : "UNKNOWN",
                        a.getScannerDescription(),
                        a.getExplanation(), a.getImpact(), a.getRecommendation(),
                        a.getSources().stream().map(SourceCitation::getIdentifier).toList(),
                        a.isAiGenerated(), a.isContextSufficient()))
                .toList();

        ScanRef ref = report.getScanRef();
        return Optional.of(new ReportView(
                report.getScanId(),
                ref != null ? ref.getImage() : null,
                ref != null ? ref.getScannerVersion() : null,
                ref != null ? ref.getScanDate() : null,
                report.getStatus().name(),
                report.getErrorMessage(),
                vulnerabilities));
    }

    @Override
    public PdfStatusView requestReportPdf(String scanId) {
        Optional<ReportEntity> reportOpt = analysisRepository.findReportByScanId(scanId);
        if (reportOpt.isEmpty()) {
            return new PdfStatusView(scanId, "NOT_GENERATED");
        }
        ReportEntity report = reportOpt.get();

        if (report.getPdfStatus() == net.devguard.analysis.infra.enums.PdfStatus.READY) {
            return new PdfStatusView(scanId, report.getPdfStatus().name());
        }

        report.markPdfGenerating();
        analysisRepository.saveReport(report);

        executor.submit(() -> generatePdf(scanId));

        return new PdfStatusView(scanId, report.getPdfStatus().name());
    }

    private void generatePdf(String scanId) {
        try {
            ReportView view = getReport(scanId)
                    .orElseThrow(() -> new IllegalArgumentException("Rapport introuvable"));

            List<ReportRenderer.VulnerabilityRow> rows = view.vulnerabilities().stream()
                    .map(v -> new ReportRenderer.VulnerabilityRow(
                            v.cveId(), v.packageName(), v.installedVersion(), v.fixedVersion(),
                            v.severity(), v.scannerDescription(),
                            v.explanation(), v.impact(), v.recommendation(),
                            v.sources(), v.aiGenerated(), v.contextSufficient()))
                    .toList();

            ReportRenderer.ReportContent content = new ReportRenderer.ReportContent(
                    view.scanId(), view.image(), view.scannerVersion(), view.scanDate(),
                    java.time.Instant.now().toString(), view.status(), view.errorMessage(),
                    rows, List.of("Rapport généré par DevGuard."));

            byte[] pdfBytes = reportRenderer.render(content);

            Path dir = Path.of("reports");
            Files.createDirectories(dir);
            Path file = dir.resolve(scanId + ".pdf");
            Files.write(file, pdfBytes);

            ReportEntity report = analysisRepository.findReportByScanId(scanId).orElseThrow();
            report.markPdfReady(file.toString());
            analysisRepository.saveReport(report);
            log.info("PDF généré pour scan {} : {}", scanId, file);

        } catch (Exception e) {
            log.error("Erreur génération PDF pour scan {}", scanId, e);
            analysisRepository.findReportByScanId(scanId).ifPresent(report -> {
                report.markPdfFailed();
                analysisRepository.saveReport(report);
            });
        }
    }

    @Override
    public Optional<PdfDocumentView> getReportPdf(String scanId) {
        return analysisRepository.findReportByScanId(scanId)
                .filter(r -> r.getPdfStatus() == net.devguard.analysis.infra.enums.PdfStatus.READY)
                .flatMap(r -> {
                    try {
                        byte[] bytes = Files.readAllBytes(Path.of(r.getPdfPath()));
                        return Optional.of(new PdfDocumentView(scanId, "application/pdf", bytes));
                    } catch (IOException e) {
                        log.error("Erreur lecture PDF pour scan {}", scanId, e);
                        return Optional.empty();
                    }
                });
    }

    private AnalysisStatusView toStatusView(ReportEntity report) {
        return new AnalysisStatusView(report.getScanId(),
                report.getStatus().name(), report.getErrorMessage());
    }
}
