package net.devguard.analysis.app;

import net.devguard.analysis.app.mock.MockScanFacade;
import net.devguard.analysis.app.scan.GrpcScanFacade;
import net.devguard.analysis.app.scan.HttpScanFacade;
import net.devguard.analysis.service.impl.ScanFacadePort;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Séléection du transport vers le module scan (spec 6.5) :
 * gRPC &gt; HTTP &gt; mock &gt; stub vide.
 */
class ScanFacadeConfigTest {

    private final ScanFacadeConfig config = new ScanFacadeConfig();

    @Test
    @DisplayName("cible gRPC renseignée -> GrpcScanFacade (prioritaire sur HTTP)")
    void grpcTargetWinsOverHttp() {
        ScanFacadePort port = config.scanFacadePort(
                "http://127.0.0.1:8080/api", "secret", "localhost:9090", 1000, environment());

        try {
            assertInstanceOf(GrpcScanFacade.class, port);
        } finally {
            closeQuietly(port);
        }
    }

    @Test
    @DisplayName("pas de cible gRPC mais une base URL -> HttpScanFacade")
    void httpUsedWhenNoGrpcTarget() {
        ScanFacadePort port = config.scanFacadePort(
                "http://127.0.0.1:8080/api", "secret", "  ", 1000, environment());

        assertInstanceOf(HttpScanFacade.class, port);
    }

    @Test
    @DisplayName("rien de renseigné + profil mock -> MockScanFacade")
    void mockProfileIsUsedAsFallback() {
        ScanFacadePort port = config.scanFacadePort("", "", "", 1000, mockEnvironment());

        assertInstanceOf(MockScanFacade.class, port);
    }

    @Test
    @DisplayName("rien de renseigné + pas de mock -> stub vide")
    void emptyStubWhenNothingConfigured() {
        ScanFacadePort port = config.scanFacadePort("", "", "", 1000, environment());

        assertTrue(port.getScanSummary("scan-001", "user-1").isEmpty());
        assertEquals(List.of(), port.getFindings("scan-001", "user-1"));
    }

    @Test
    @DisplayName("deadline gRPC négative ou nulle -> défaut appliqué par le client")
    void nonPositiveDeadlineFallsBackToDefault() {
        // Ne doit pas lever d'exception à la construction.
        ScanFacadePort port = config.scanFacadePort("", "", "localhost:9090", 0, environment());

        try {
            assertInstanceOf(GrpcScanFacade.class, port);
        } finally {
            closeQuietly(port);
        }
    }

    private static MockEnvironment environment() {
        return new MockEnvironment();
    }

    private static MockEnvironment mockEnvironment() {
        return new MockEnvironment().withProperty("spring.profiles.active", "mock");
    }

    private static void closeQuietly(ScanFacadePort port) {
        if (port instanceof AutoCloseable closeable) {
            try {
                closeable.close();
            } catch (Exception ignored) {
                // fermeture best-effort du canal de test
            }
        }
    }
}
