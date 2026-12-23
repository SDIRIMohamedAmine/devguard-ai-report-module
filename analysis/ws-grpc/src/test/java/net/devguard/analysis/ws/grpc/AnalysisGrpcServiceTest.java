package net.devguard.analysis.ws.grpc;

import io.grpc.ManagedChannel;
import io.grpc.Server;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import io.grpc.inprocess.InProcessChannelBuilder;
import io.grpc.inprocess.InProcessServerBuilder;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportSummaryView;
import net.devguard.analysis.service.api.dto.ReportView;
import net.devguard.analysis.service.api.dto.ScanSummaryView;
import net.devguard.analysis.v1.AnalysisFacadeGrpc;
import net.devguard.analysis.v1.AnalysisStatus;
import net.devguard.analysis.v1.GetReportRequest;
import net.devguard.analysis.v1.GetStatusRequest;
import net.devguard.analysis.v1.PdfDocument;
import net.devguard.analysis.v1.PdfStatus;
import net.devguard.analysis.v1.Report;
import net.devguard.analysis.v1.RequestAnalysisRequest;
import net.devguard.analysis.v1.RequestPdfRequest;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Teste le serveur gRPC {@code ws-grpc} : chaque RPC délègue correctement à
 * {@link AnalysisFacade} (service-api) et mappe les erreurs en statuts gRPC.
 */
class AnalysisGrpcServiceTest {

    private static final String SERVER_NAME = "analysis-facade-test";

    private static Server server;
    private static FakeFacade facade;

    private ManagedChannel channel;
    private AnalysisFacadeGrpc.AnalysisFacadeBlockingStub stub;

    @BeforeAll
    static void startServer() throws Exception {
        facade = new FakeFacade();
        server = InProcessServerBuilder.forName(SERVER_NAME)
                .directExecutor()
                .addService(new AnalysisGrpcService(facade))
                .build()
                .start();
    }

    @AfterAll
    static void stopServer() throws Exception {
        if (server != null) {
            server.shutdownNow();
            server.awaitTermination(5, TimeUnit.SECONDS);
        }
    }

    @BeforeEach
    void setUp() {
        facade.reset();
        channel = InProcessChannelBuilder.forName(SERVER_NAME).directExecutor().build();
        stub = AnalysisFacadeGrpc.newBlockingStub(channel);
    }

    @AfterEach
    void tearDown() {
        channel.shutdownNow();
    }

    @Test
    @DisplayName("RequestAnalysis délègue et renvoie le statut")
    void requestAnalysisDelegates() {
        AnalysisStatus status = stub.requestAnalysis(
                RequestAnalysisRequest.newBuilder().setScanId("scan-007").build());

        assertEquals("scan-007", status.getScanId());
        assertEquals("IN_PROGRESS", status.getStatus());
        assertFalse(status.hasErrorMessage());
        assertEquals("scan-007", facade.lastRequested);
    }

    @Test
    @DisplayName("scan inconnu (IllegalArgumentException) -> NOT_FOUND")
    void unknownScanIsNotFound() {
        StatusRuntimeException error = assertThrows(StatusRuntimeException.class,
                () -> stub.requestAnalysis(
                        RequestAnalysisRequest.newBuilder().setScanId("nope").build()));

        assertEquals(Status.Code.NOT_FOUND, error.getStatus().getCode());
        assertTrue(error.getStatus().getDescription().contains("nope"));
    }

    @Test
    @DisplayName("GetStatus: présent -> statut, absent -> NOT_FOUND")
    void getStatusMapsPresence() {
        AnalysisStatus present = stub.getStatus(
                GetStatusRequest.newBuilder().setScanId("scan-007").build());
        assertEquals("COMPLETED", present.getStatus());
        assertEquals("rapport illisible", present.getErrorMessage());

        StatusRuntimeException missing = assertThrows(StatusRuntimeException.class,
                () -> stub.getStatus(GetStatusRequest.newBuilder().setScanId("absent").build()));
        assertEquals(Status.Code.NOT_FOUND, missing.getStatus().getCode());
    }

    @Test
    @DisplayName("GetReport: champs et findings enrichis IA mappés")
    void reportMapsVulnerabilities() {
        Report report = stub.getReport(
                GetReportRequest.newBuilder().setScanId("scan-007").build());

        assertEquals("scan-007", report.getScanId());
        assertEquals("nginx:1.24", report.getImage());
        assertEquals(2, report.getVulnerabilitiesCount());

        var first = report.getVulnerabilities(0);
        assertEquals("CVE-2024-6387", first.getCveId());
        assertEquals("CRITICAL", first.getSeverity());
        assertTrue(first.hasExplanation());
        assertTrue(first.getAiGenerated());
        assertTrue(first.getContextSufficient());
        assertEquals(2, first.getSourcesCount());

        var second = report.getVulnerabilities(1);
        assertFalse(second.hasFixedVersion(), "null -> absent");
        assertFalse(second.hasExplanation(), "pas d'analyse IA -> absent");
        assertFalse(second.getAiGenerated());
    }

    @Test
    @DisplayName("GetReport absent -> NOT_FOUND")
    void missingReportIsNotFound() {
        StatusRuntimeException error = assertThrows(StatusRuntimeException.class,
                () -> stub.getReport(GetReportRequest.newBuilder().setScanId("absent").build()));
        assertEquals(Status.Code.NOT_FOUND, error.getStatus().getCode());
    }

    @Test
    @DisplayName("RequestReportPdf renvoie le statut du PDF")
    void requestPdfReturnsStatus() {
        PdfStatus status = stub.requestReportPdf(
                RequestPdfRequest.newBuilder().setScanId("scan-007").build());

        assertEquals("scan-007", status.getScanId());
        assertEquals("GENERATING", status.getPdfStatus());
    }

    @Test
    @DisplayName("GetReportPdf renvoie les octets et le content-type")
    void getPdfReturnsBytes() {
        PdfDocument document = stub.getReportPdf(
                RequestPdfRequest.newBuilder().setScanId("scan-007").build());

        assertEquals("scan-007", document.getScanId());
        assertEquals("application/pdf", document.getContentType());
        assertArrayEquals("%PDF-1.4".getBytes(StandardCharsets.US_ASCII),
                document.getContent().toByteArray());
    }

    @Test
    @DisplayName("GetReportPdf absent -> NOT_FOUND")
    void missingPdfIsNotFound() {
        StatusRuntimeException error = assertThrows(StatusRuntimeException.class,
                () -> stub.getReportPdf(RequestPdfRequest.newBuilder().setScanId("absent").build()));
        assertEquals(Status.Code.NOT_FOUND, error.getStatus().getCode());
    }

    /** Façade factice : ne voit que service-api, aucun adapter. */
    private static final class FakeFacade implements AnalysisFacade {

        private String lastRequested;

        void reset() {
            lastRequested = null;
        }

        @Override
        public AnalysisStatusView requestAnalysis(String scanId, String userId) {
            lastRequested = scanId;
            if ("nope".equals(scanId)) {
                throw new IllegalArgumentException("Scan introuvable : " + scanId);
            }
            return new AnalysisStatusView(scanId, "IN_PROGRESS", null);
        }

        @Override
        public List<ScanSummaryView> listScans(String userId) {
            return List.of(new ScanSummaryView(
                    "scan-007", "billing-api:1.4", "Trivy 0.76.2",
                    "2026-11-27T18:57:18Z", "TERMINATED"));
        }

        @Override
        public Optional<AnalysisStatusView> getStatus(String scanId, String userId) {
            if ("absent".equals(scanId)) {
                return Optional.empty();
            }
            return Optional.of(new AnalysisStatusView(scanId, "COMPLETED", "rapport illisible"));
        }

        @Override
        public Optional<ReportView> getReport(String scanId, String userId) {
            if ("absent".equals(scanId)) {
                return Optional.empty();
            }
            var withAi = new ReportView.VulnerabilityView(
                    "CVE-2024-6387", "openssh", "9.6p1", "9.8p1", "CRITICAL",
                    "regreSSHion race condition",
                    "Race condition dans le serveur SSH.",
                    "Prise de controle totale a distance.",
                    "Mettre a jour openssh.",
                    List.of("https://www.openssh.com/txt/release-9.8p1",
                            "https://nvd.nist.gov/vuln/detail/CVE-2024-6387"),
                    true, true);
            var withoutAi = new ReportView.VulnerabilityView(
                    "CVE-2025-0001", "musl", "1.2.5-r3", null, "HIGH",
                    "descripteur de scanner", null, null, null, List.of(),
                    false, false);
            return Optional.of(new ReportView(
                    scanId, "nginx:1.24", "Clair 4.7.4", "2026-11-17T10:00:00Z",
                    "PARTIAL", null, List.of(withAi, withoutAi)));
        }

        @Override
        public List<ReportSummaryView> listReports(String userId) {
            return List.of();
        }

        @Override
        public PdfStatusView requestReportPdf(String scanId, String userId) {
            return new PdfStatusView(scanId, "GENERATING");
        }

        @Override
        public Optional<PdfDocumentView> getReportPdf(String scanId, String userId) {
            if ("absent".equals(scanId)) {
                return Optional.empty();
            }
            return Optional.of(new PdfDocumentView(
                    scanId, "application/pdf", "%PDF-1.4".getBytes(StandardCharsets.US_ASCII)));
        }
    }
}
