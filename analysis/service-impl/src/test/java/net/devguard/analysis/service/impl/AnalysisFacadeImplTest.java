package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.ReportRenderer;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.ScanRef;
import net.devguard.analysis.infra.enums.AnalysisStatus;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Tests unitaires §10.1 — contrat ScanFacade, dédoublonnage, statuts de rapport.
 */
@ExtendWith(MockitoExtension.class)
class AnalysisFacadeImplTest {

    @Mock
    private AnalysisRepository analysisRepository;
    @Mock
    private ScanFacadePort scanFacade;
    @Mock
    private RagOrchestrator ragOrchestrator;
    @Mock
    private ReportRenderer reportRenderer;
    @Mock
    private AnalysisEventPublisher eventPublisher;

    private AnalysisFacadeImpl facade;

    private static final String SCAN_ID = "scan-test";

    private static ScanFacadePort.ScanSummary summary() {
        return new ScanFacadePort.ScanSummary(
                SCAN_ID, "nginx:1.24", "Clair 4.7.4", "2026-11-17T10:00:00Z", "TERMINATED");
    }

    private static ScanFacadePort.FindingDto finding(String cve, String pkg, String sev) {
        return new ScanFacadePort.FindingDto(
                cve, pkg, "1.0.0", "1.0.1", sev,
                "Description " + cve, "layer:sha256:abc");
    }

    private ReportEntity existingReport(AnalysisStatus status) {
        ReportEntity report = new ReportEntity(SCAN_ID,
                new ScanRef("nginx:1.24", "Clair 4.7.4", "2026-11-17T10:00:00Z"));
        if (status == AnalysisStatus.COMPLETED) {
            report.markCompleted();
        } else if (status == AnalysisStatus.FAILED) {
            report.markFailed("ancien échec");
        } else if (status == AnalysisStatus.IN_PROGRESS) {
            report.markInProgress();
        }
        return report;
    }

    @BeforeEach
    void setUp() {
        facade = new AnalysisFacadeImpl(
                analysisRepository, scanFacade, ragOrchestrator, reportRenderer, eventPublisher);
    }

    // ── 1. Contrat ScanFacade ──

    @Test
    @DisplayName("scan inconnu → IllegalArgumentException")
    void unknownScan() {
        when(scanFacade.getScanSummary(eq("nope"), any())).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> facade.requestAnalysis("nope", null));
    }

    @Test
    @DisplayName("aucun finding → rapport FAILED « Aucun finding reçu »")
    void noFindings() {
        when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of());
        ReportEntity report = existingReport(AnalysisStatus.PENDING);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));

        facade.processAnalysis(SCAN_ID);

        assertEquals(AnalysisStatus.FAILED, report.getStatus());
        assertEquals("Aucun finding reçu du module scan", report.getErrorMessage());
        verify(eventPublisher).publishAnalysisCompleted(SCAN_ID, "FAILED");
    }

    // ── 2. Dédoublonnage / regroupement ──

    @Test
    @DisplayName("findings dupliqués (même CVE + paquet) → une seule analyse")
    void deduplicatesFindings() {
        when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH"),
                finding("CVE-2024-0001", "nginx", "HIGH"),   // doublon exact
                finding("CVE-2024-0002", "openssl", "CRITICAL")));
        ReportEntity report = existingReport(AnalysisStatus.PENDING);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));
        when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(successResult());

        facade.processAnalysis(SCAN_ID);

        verify(ragOrchestrator, times(2)).analyzeFinding(eq(SCAN_ID), any());
        assertEquals(AnalysisStatus.COMPLETED, report.getStatus());
    }

    @Test
    @DisplayName("même CVE mais paquet différent → deux analyses distinctes")
    void sameCveDifferentPackage() {
        when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH"),
                finding("CVE-2024-0001", "curl", "HIGH")));
        ReportEntity report = existingReport(AnalysisStatus.PENDING);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));
        when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(successResult());

        facade.processAnalysis(SCAN_ID);

        verify(ragOrchestrator, times(2)).analyzeFinding(eq(SCAN_ID), any());
    }

    // ── Statuts finaux ──

    @Test
    @DisplayName("toutes les analyses réussissent → COMPLETED")
    void allSuccessCompleted() {
        when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH"),
                finding("CVE-2024-0002", "openssl", "CRITICAL")));
        ReportEntity report = existingReport(AnalysisStatus.PENDING);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));
        when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(successResult());

        facade.processAnalysis(SCAN_ID);

        assertEquals(AnalysisStatus.COMPLETED, report.getStatus());
        assertNull(report.getErrorMessage());
        verify(eventPublisher).publishAnalysisCompleted(SCAN_ID, "COMPLETED");
    }

    @Test
    @DisplayName("un échec parmi plusieurs → PARTIAL (IA-15)")
    void partialWhenOneFails() {
        when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH"),
                finding("CVE-2024-0002", "openssl", "HIGH")));
        ReportEntity report = existingReport(AnalysisStatus.PENDING);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));
        when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(successResult())
                .thenReturn(RagOrchestrator.AnalysisResult.failure(
                        new net.devguard.analysis.infra.entity.FindingRef(
                                "CVE-2024-0002", "openssl", "1.0", "1.1", "HIGH", "d", "l"),
                        "LLM down"));

        facade.processAnalysis(SCAN_ID);

        assertEquals(AnalysisStatus.PARTIAL, report.getStatus());
        assertNotNull(report.getErrorMessage());
        verify(eventPublisher).publishAnalysisCompleted(SCAN_ID, "PARTIAL");
    }

    @Test
    @DisplayName("toutes les analyses échouent → FAILED « Aucune analyse IA »")
    void allFailFailed() {
        when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH")));
        ReportEntity report = existingReport(AnalysisStatus.PENDING);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));
        when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(RagOrchestrator.AnalysisResult.failure(
                        new net.devguard.analysis.infra.entity.FindingRef(
                                "CVE-2024-0001", "nginx", "1.0", "1.1", "HIGH", "d", "l"),
                        "quota"));

        facade.processAnalysis(SCAN_ID);

        assertEquals(AnalysisStatus.FAILED, report.getStatus());
        assertEquals("Aucune analyse IA n'a pu être produite", report.getErrorMessage());
        verify(eventPublisher).publishAnalysisCompleted(SCAN_ID, "FAILED");
    }

    // ── Idempotence ──

    @Test
    @DisplayName("rapport déjà COMPLETED → requestAnalysis ne relance pas")
    void idempotentWhenCompleted() {
        ReportEntity done = existingReport(AnalysisStatus.COMPLETED);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(done));

        AnalysisStatusView view = facade.requestAnalysis(SCAN_ID, null);

        assertEquals("COMPLETED", view.status());
        verify(scanFacade, never()).getScanSummary(any(), any());
        verify(ragOrchestrator, never()).analyzeFinding(any(), any());
    }

    @Test
    @DisplayName("rapport FAILED → requestAnalysis relance (retry autorisé)")
    void failedCanBeRetried() {
        ReportEntity failed = existingReport(AnalysisStatus.FAILED);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(failed));
        when(scanFacade.getScanSummary(eq(SCAN_ID), any())).thenReturn(Optional.of(summary()));
        // Consommés par la tâche asynchrone, qui peut encore tourner (ou non)
        // quand le test se termine : stubs lenients pour que la strictness de
        // Mockito ne dépende pas de l'ordonnancement du pool de workers.
        lenient().when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH")));
        lenient().when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(successResult());

        AnalysisStatusView view = facade.requestAnalysis(SCAN_ID, null);

        // La vue est figée avant le lancement asynchrone : déterministe.
        assertEquals("IN_PROGRESS", view.status());
        verify(scanFacade).getScanSummary(eq(SCAN_ID), any());
        // Au minimum le save synchrone de requestAnalysis
        verify(analysisRepository, atLeastOnce()).saveReport(failed);
    }

    // ── Assemblage du rapport ──

    @Test
    @DisplayName("getReport : rapport absent → empty")
    void reportAbsent() {
        when(analysisRepository.findReportByScanId("x")).thenReturn(Optional.empty());
        assertTrue(facade.getReport("x", null).isEmpty());
    }

    @Test
    @DisplayName("getStatus : reflet de l'état en base")
    void statusReflectsRepository() {
        ReportEntity report = existingReport(AnalysisStatus.IN_PROGRESS);
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report));

        var status = facade.getStatus(SCAN_ID, null);

        assertTrue(status.isPresent());
        assertEquals("IN_PROGRESS", status.get().status());
    }

    @Test
    @DisplayName("listScans : catalogue miroir du module scan, restreint à l'utilisateur")
    void listScansMirrorsPortCatalog() {
        when(scanFacade.listScans("user-42")).thenReturn(List.of(
                new ScanFacadePort.ScanSummary("scan-010", "alpine:3.20", "Trivy 0.76.2",
                        "2026-11-27T20:06:57Z", "TERMINATED"),
                new ScanFacadePort.ScanSummary("scan-011", "alpine:3.20", null,
                        "2026-11-27T20:06:57Z", "FAILED")));

        var catalog = facade.listScans("user-42");

        verify(scanFacade).listScans("user-42");
        assertEquals(2, catalog.size());
        assertEquals("scan-010", catalog.get(0).scanId());
        assertEquals("alpine:3.20", catalog.get(0).image());
        assertEquals("Trivy 0.76.2", catalog.get(0).scannerVersion());
        assertNull(catalog.get(1).scannerVersion(), "scannerVersion null doit passer");
        assertEquals("FAILED", catalog.get(1).status());
    }

    // ── Contrôle d'accès par utilisateur ──

    private ReportEntity ownedReport(String owner) {
        ReportEntity report = existingReport(AnalysisStatus.COMPLETED);
        report.assignTo(owner);
        return report;
    }

    @Test
    @DisplayName("listReports : seul les rapports de l'appelant sont rendus")
    void listReportsKeepsOnlyOwn() {
        ReportEntity mine = ownedReport("alice");
        ReportEntity theirs = new ReportEntity("scan-autre",
                new ScanRef("alpine:3.20", "Trivy 0.76.2", "2026-11-27T20:06:57Z"));
        theirs.assignTo("bob");
        when(analysisRepository.findAllReports()).thenReturn(List.of(mine, theirs));
        when(analysisRepository.countAnalysesByScanId()).thenReturn(Map.of());

        var visible = facade.listReports("alice");

        assertEquals(1, visible.size());
        assertEquals(SCAN_ID, visible.get(0).scanId());
    }

    @Test
    @DisplayName("listReports : sans identité (JWT désactivé) → tout est rendu")
    void listReportsWithoutIdentityReturnsEverything() {
        when(analysisRepository.findAllReports())
                .thenReturn(List.of(ownedReport("alice"), ownedReport("bob")));
        when(analysisRepository.countAnalysesByScanId()).thenReturn(Map.of());

        assertEquals(2, facade.listReports(null).size());
    }

    @Test
    @DisplayName("getReport : rapport d'un autre utilisateur → empty (404 côté REST)")
    void getReportHiddenFromStranger() {
        when(analysisRepository.findReportByScanId(SCAN_ID))
                .thenReturn(Optional.of(ownedReport("alice")));

        assertTrue(facade.getReport(SCAN_ID, "bob").isEmpty());
        assertTrue(facade.getReport(SCAN_ID, "alice").isPresent());
    }

    @Test
    @DisplayName("getStatus : refusé à l'étranger, rendu au propriétaire")
    void statusHiddenFromStranger() {
        when(analysisRepository.findReportByScanId(SCAN_ID))
                .thenReturn(Optional.of(ownedReport("alice")));

        assertTrue(facade.getStatus(SCAN_ID, "bob").isEmpty());
        assertTrue(facade.getStatus(SCAN_ID, "alice").isPresent());
    }

    @Test
    @DisplayName("requestAnalysis : relancer l'analyse d'autrui → IllegalArgumentException")
    void requestAnalysisDeniedForStranger() {
        when(analysisRepository.findReportByScanId(SCAN_ID))
                .thenReturn(Optional.of(ownedReport("alice")));

        assertThrows(IllegalArgumentException.class,
                () -> facade.requestAnalysis(SCAN_ID, "bob"));
        verify(scanFacade, never()).getScanSummary(any(), any());
    }

    @Test
    @DisplayName("requestAnalysis : le propriétaire peut relancer son propre rapport")
    void requestAnalysisAllowedForOwner() {
        ReportEntity failed = ownedReport("alice");
        failed.markFailed("ancien échec");
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(failed));
        when(scanFacade.getScanSummary(eq(SCAN_ID), any())).thenReturn(Optional.of(summary()));
        lenient().when(scanFacade.getFindings(eq(SCAN_ID), any())).thenReturn(List.of(
                finding("CVE-2024-0001", "nginx", "HIGH")));
        lenient().when(ragOrchestrator.analyzeFinding(eq(SCAN_ID), any()))
                .thenReturn(successResult());

        AnalysisStatusView view = facade.requestAnalysis(SCAN_ID, "alice");

        assertEquals("IN_PROGRESS", view.status());
        assertEquals("alice", failed.getUserId(), "le proprietaire ne change pas");
    }

    // ── helpers ──

    private static RagOrchestrator.AnalysisResult successResult() {
        return RagOrchestrator.AnalysisResult.success(
                new net.devguard.analysis.infra.entity.FindingRef(
                        "CVE-X", "pkg", "1.0", "1.1", "HIGH", "d", "l"),
                "explication", "impact", "recommandation",
                List.of(), true, "test-model");
    }
}
