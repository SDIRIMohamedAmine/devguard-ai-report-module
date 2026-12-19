package net.devguard.analysis.service.grpc.cli;

import io.grpc.ManagedChannel;
import io.grpc.Server;
import io.grpc.Status;
import io.grpc.inprocess.InProcessChannelBuilder;
import io.grpc.inprocess.InProcessServerBuilder;
import io.grpc.stub.StreamObserver;
import net.devguard.scan.v1.Finding;
import net.devguard.scan.v1.GetFindingsRequest;
import net.devguard.scan.v1.GetScanSummaryRequest;
import net.devguard.scan.v1.ScanFacadeGrpc;
import net.devguard.scan.v1.ScanSummary;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Teste {@link ScanFacadeGrpcClient} contre un serveur gRPC in-process qui
 * rejoue le contrat de {@code scan_facade.proto}.
 */
class ScanFacadeGrpcClientTest {

    private static final String SERVER_NAME = "scan-facade-test";

    /** Comportement piloté par les tests : OK, NOT_FOUND, UNAVAILABLE, blocage. */
    private enum Mode { OK, NOT_FOUND, UNAVAILABLE, HANG }

    private static volatile Mode mode = Mode.OK;
    private static volatile String lastScanId;

    private static Server server;

    private ManagedChannel channel;
    private ScanFacadeGrpcClient client;

    @BeforeAll
    static void startServer() throws Exception {
        server = InProcessServerBuilder.forName(SERVER_NAME)
                .directExecutor()
                .addService(new FakeScanFacade())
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
        mode = Mode.OK;
        lastScanId = null;
        // Le canal in-process n'utilise pas directExecutor : le test de délai
        // peut donc bloquer le serveur sans bloquer l'appelant.
        // Le délai commun reste large (defaut production) : 300 ms était
        // trop juste sous charge et rendait le test flaky.
        channel = InProcessChannelBuilder.forName(SERVER_NAME).build();
        client = new ScanFacadeGrpcClient(channel, SERVER_NAME, Duration.ofSeconds(5));
    }

    @AfterEach
    void tearDown() {
        client.close();
    }

    @Test
    @DisplayName("summary: le contrat proto est lu tel quel")
    void summaryIsReadFromProto() {
        Optional<ScanSummary> summary = client.getScanSummary("scan-007");

        assertTrue(summary.isPresent());
        assertEquals("scan-007", summary.get().getScanId());
        assertEquals("billing-api:1.4", summary.get().getImage());
        assertEquals("Trivy 0.76.2", summary.get().getScannerVersion());
        assertEquals("2026-11-27T18:57:18Z", summary.get().getScanDate());
        assertEquals("TERMINATED", summary.get().getStatus());
        assertEquals("scan-007", lastScanId);
    }

    @Test
    @DisplayName("findings: champs optionnels distingués de la chaîne vide")
    void findingsPreserveOptionalPresence() {
        List<Finding> findings = client.getFindings("scan-007");

        assertEquals(2, findings.size());

        Finding first = findings.get(0);
        assertEquals("CVE-2026-107891", first.getCveId());
        assertTrue(first.hasFixedVersion(), "fixed_version renseigné -> présent");
        assertEquals("1.2.5-r4", first.getFixedVersion());
        assertTrue(first.hasScannerDescription());
        assertTrue(first.hasLayerOrSource());

        Finding second = findings.get(1);
        assertFalse(second.hasFixedVersion(), "fixed_version null -> absent");
        assertFalse(second.hasScannerDescription(), "scannerDescription null -> absent");
        assertEquals("CRITICAL", second.getSeverity());
    }

    @Test
    @DisplayName("NOT_FOUND -> Optional.empty() et liste vide")
    void notFoundMapsToEmpty() {
        mode = Mode.NOT_FOUND;

        assertTrue(client.getScanSummary("scan-404").isEmpty());
        assertEquals(List.of(), client.getFindings("scan-404"));
    }

    @Test
    @DisplayName("UNAVAILABLE -> IllegalStateException 'injoignable'")
    void unavailableMapsToUnreachable() {
        mode = Mode.UNAVAILABLE;

        IllegalStateException error = assertThrows(
                IllegalStateException.class, () -> client.getScanSummary("scan-007"));

        assertTrue(error.getMessage().contains("injoignable"),
                "message: " + error.getMessage());
        assertTrue(error.getMessage().contains(SERVER_NAME),
                "message: " + error.getMessage());
        assertThrows(IllegalStateException.class, () -> client.getFindings("scan-007"));
    }

    @Test
    @DisplayName("délai dépassé -> IllegalStateException explicite")
    void deadlineExceededMapsToClearMessage() {
        mode = Mode.HANG;

        // Client impatient sur SON propre canal : client.close() ferme le
        // canal, on ne veut pas tuer le canal partagé des autres tests.
        ScanFacadeGrpcClient impatient = new ScanFacadeGrpcClient(
                InProcessChannelBuilder.forName(SERVER_NAME).build(),
                SERVER_NAME, Duration.ofMillis(300));
        try {
            IllegalStateException error = assertThrows(
                    IllegalStateException.class, () -> impatient.getScanSummary("scan-007"));

            assertTrue(error.getMessage().contains("delai depasse"),
                    "message: " + error.getMessage());
        } finally {
            impatient.close();
        }
    }

    @Test
    @DisplayName("cible gRPC vide refusée à la construction")
    void blankTargetIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> new ScanFacadeGrpcClient("   ", Duration.ofSeconds(1)));
    }

    /** Serveur factice rejouant le contrat. */
    private static final class FakeScanFacade extends ScanFacadeGrpc.ScanFacadeImplBase {

        @Override
        public void getScanSummary(GetScanSummaryRequest request,
                                   StreamObserver<ScanSummary> observer) {
            lastScanId = request.getScanId();
            switch (mode) {
                case NOT_FOUND:
                    observer.onError(Status.NOT_FOUND
                            .withDescription("scan inconnu").asRuntimeException());
                    break;
                case UNAVAILABLE:
                    observer.onError(Status.UNAVAILABLE
                            .withDescription("connection refused").asRuntimeException());
                    break;
                case HANG:
                    try {
                        Thread.sleep(1_500);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                    observer.onCompleted();
                    break;
                default:
                    observer.onNext(ScanSummary.newBuilder()
                            .setScanId(request.getScanId())
                            .setImage("billing-api:1.4")
                            .setScannerVersion("Trivy 0.76.2")
                            .setScanDate("2026-11-27T18:57:18Z")
                            .setStatus("TERMINATED")
                            .build());
                    observer.onCompleted();
            }
        }

        @Override
        public void getFindings(GetFindingsRequest request,
                                StreamObserver<net.devguard.scan.v1.FindingsResponse> observer) {
            lastScanId = request.getScanId();
            if (mode == Mode.NOT_FOUND) {
                observer.onError(Status.NOT_FOUND
                        .withDescription("scan inconnu").asRuntimeException());
                return;
            }
            if (mode == Mode.UNAVAILABLE) {
                observer.onError(Status.UNAVAILABLE
                        .withDescription("connection refused").asRuntimeException());
                return;
            }
            Finding first = Finding.newBuilder()
                    .setCveId("CVE-2026-107891")
                    .setPackageName("musl")
                    .setInstalledVersion("1.2.5-r3")
                    .setFixedVersion("1.2.5-r4")
                    .setSeverity("HIGH")
                    .setScannerDescription("musl libc before 1.2.7")
                    .setLayerOrSource("layer:sha256:08bc")
                    .build();
            Finding second = Finding.newBuilder()
                    .setCveId("CVE-2025-68121")
                    .setPackageName("stdlib")
                    .setInstalledVersion("v1.24.6")
                    .setSeverity("CRITICAL")
                    .setLayerOrSource("source:go.mod")
                    .build();
            observer.onNext(net.devguard.scan.v1.FindingsResponse.newBuilder()
                    .addFindings(first)
                    .addFindings(second)
                    .build());
            observer.onCompleted();
        }
    }
}
