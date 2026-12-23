package net.devguard.analysis.app.scan;

import io.grpc.ManagedChannel;
import io.grpc.Server;
import io.grpc.Status;
import io.grpc.inprocess.InProcessChannelBuilder;
import io.grpc.inprocess.InProcessServerBuilder;
import io.grpc.stub.StreamObserver;
import net.devguard.analysis.service.grpc.cli.ScanFacadeGrpcClient;
import net.devguard.analysis.service.impl.ScanFacadePort;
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
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Teste la traduction proto → {@link ScanFacadePort} assurée par
 * {@link GrpcScanFacade} (le seul point de traduction du transport gRPC).
 */
class GrpcScanFacadeTest {

    private static final String SERVER_NAME = "grpc-scan-facade-test";

    private static volatile boolean notFound;
    private static Server server;

    private ManagedChannel channel;
    private GrpcScanFacade facade;

    @BeforeAll
    static void startServer() throws Exception {
        server = InProcessServerBuilder.forName(SERVER_NAME)
                .directExecutor()
                .addService(new FakeScanService())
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
        notFound = false;
        channel = InProcessChannelBuilder.forName(SERVER_NAME).build();
        facade = new GrpcScanFacade(
                new ScanFacadeGrpcClient(channel, SERVER_NAME, Duration.ofSeconds(2)));
    }

    @AfterEach
    void tearDown() {
        facade.close();
    }

    @Test
    @DisplayName("summary proto -> record du port, champs dans l'ordre")
    void summaryIsTranslated() {
        ScanFacadePort.ScanSummary summary = facade.getScanSummary("scan-007", "user-1").orElseThrow();

        assertEquals("scan-007", summary.scanId());
        assertEquals("nginx:1.24", summary.image());
        assertEquals("Clair 4.7.4", summary.scannerVersion());
        assertEquals("2026-11-17T10:00:00Z", summary.scanDate());
        assertEquals("TERMINATED", summary.status());
    }

    @Test
    @DisplayName("champs proto absents -> null dans le record (pas de chaîne vide)")
    void absentProtoFieldsBecomeNulls() {
        List<ScanFacadePort.FindingDto> findings = facade.getFindings("scan-001", "user-1");

        assertEquals(2, findings.size());

        ScanFacadePort.FindingDto complete = findings.get(0);
        assertEquals("CVE-2024-6387", complete.cveId());
        assertEquals("9.8p1", complete.fixedVersion());
        assertEquals("regreSSHion race condition", complete.scannerDescription());
        assertEquals("layer:sha256:g7h8i9", complete.layerOrSource());

        ScanFacadePort.FindingDto sparse = findings.get(1);
        assertEquals("CVE-2025-0001", sparse.cveId());
        assertNull(sparse.fixedVersion(), "absent -> null, jamais \"\"");
        assertNull(sparse.scannerDescription(), "absent -> null, jamais \"\"");
        assertEquals("source:go.mod", sparse.layerOrSource());
        assertEquals("HIGH", sparse.severity());
    }

    @Test
    @DisplayName("scan inconnu -> Optional.empty() et liste vide")
    void notFoundIsTranslatedAsEmpty() {
        notFound = true;

        assertTrue(facade.getScanSummary("scan-404", "user-1").isEmpty());
        assertEquals(List.of(), facade.getFindings("scan-404", "user-1"));
    }

    @Test
    @DisplayName("erreur de transport -> IllegalStateException (comme en HTTP)")
    void transportFailureIsIllegalState() {
        // Canal fermé : le client reçoit UNAVAILABLE.
        channel.shutdownNow();

        assertThrows(IllegalStateException.class, () -> facade.getScanSummary("scan-007", "user-1"));
    }

    /** Serveur factice en pur proto (aucun type du domaine). */
    private static final class FakeScanService extends ScanFacadeGrpc.ScanFacadeImplBase {

        @Override
        public void getScanSummary(GetScanSummaryRequest request,
                                   StreamObserver<ScanSummary> observer) {
            if (notFound) {
                observer.onError(Status.NOT_FOUND.asRuntimeException());
                return;
            }
            observer.onNext(ScanSummary.newBuilder()
                    .setScanId(request.getScanId())
                    .setImage("nginx:1.24")
                    .setScannerVersion("Clair 4.7.4")
                    .setScanDate("2026-11-17T10:00:00Z")
                    .setStatus("TERMINATED")
                    .build());
            observer.onCompleted();
        }

        @Override
        public void getFindings(GetFindingsRequest request,
                                StreamObserver<net.devguard.scan.v1.FindingsResponse> observer) {
            if (notFound) {
                observer.onError(Status.NOT_FOUND.asRuntimeException());
                return;
            }
            Finding complete = Finding.newBuilder()
                    .setCveId("CVE-2024-6387")
                    .setPackageName("openssh")
                    .setInstalledVersion("9.6p1")
                    .setFixedVersion("9.8p1")
                    .setSeverity("CRITICAL")
                    .setScannerDescription("regreSSHion race condition")
                    .setLayerOrSource("layer:sha256:g7h8i9")
                    .build();
            Finding sparse = Finding.newBuilder()
                    .setCveId("CVE-2025-0001")
                    .setPackageName("musl")
                    .setInstalledVersion("1.2.5-r3")
                    .setSeverity("HIGH")
                    .setLayerOrSource("source:go.mod")
                    .build();
            observer.onNext(net.devguard.scan.v1.FindingsResponse.newBuilder()
                    .addFindings(complete)
                    .addFindings(sparse)
                    .build());
            observer.onCompleted();
        }
    }
}
