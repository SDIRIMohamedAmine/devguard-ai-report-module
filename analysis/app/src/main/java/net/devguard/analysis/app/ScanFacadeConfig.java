package net.devguard.analysis.app;

import net.devguard.analysis.app.mock.MockScanFacade;
import net.devguard.analysis.app.scan.GrpcScanFacade;
import net.devguard.analysis.app.scan.HttpScanFacade;
import net.devguard.analysis.service.impl.ScanFacadePort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

/**
 * Assemblage de l'unique bean {@link ScanFacadePort} :
 *
 * <ol>
 *   <li>{@code devguard.scan.grpc-target} renseigné → {@link GrpcScanFacade}
 *       (façade {@code ScanFacade} du module scan en gRPC, spec 6.5) ;</li>
 *   <li>sine qua non, {@code devguard.scan.base-url} renseigné → {@link HttpScanFacade}
 *       (vrais endpoints HTTP du module scan, joignable via Tailscale), avec
 *       l'en-tête {@code X-Scanner-Token} si {@code devguard.scan.token}
 *       est renseigné (le module scan répond 401 sans) ;</li>
 *   <li>sine qua non, profil {@code mock} → {@link MockScanFacade}
 *       (données simulées : nginx:1.24, 7 CVE) ;</li>
 *   <li>sinon → stub vide : aucun scan disponible.</li>
 * </ol>
 */
@Configuration
public class ScanFacadeConfig {

    private static final Logger log = LoggerFactory.getLogger(ScanFacadeConfig.class);

    @Bean
    public ScanFacadePort scanFacadePort(
            @Value("${devguard.scan.base-url:}") String baseUrl,
            @Value("${devguard.scan.token:}") String scannerToken,
            @Value("${devguard.scan.grpc-target:}") String grpcTarget,
            @Value("${devguard.scan.grpc-deadline-ms:5000}") long grpcDeadlineMs,
            Environment environment) {

        // Priorite : gRPC (spec 6.5, modules separes) > HTTP (co-deploiement) > mock > stub.
        String grpc = grpcTarget == null ? "" : grpcTarget.trim();
        if (!grpc.isEmpty()) {
            log.info("[scan] module scan reel branchement gRPC : {}", grpc);
            return new GrpcScanFacade(grpc, Duration.ofMillis(grpcDeadlineMs));
        }

        String base = baseUrl == null ? "" : baseUrl.trim();
        if (!base.isEmpty()) {
            String token = scannerToken == null ? "" : scannerToken.trim();
            log.info("[scan] module scan reel branchement HTTP : {} (X-Scanner-Token : {})",
                    base, token.isEmpty() ? "absent" : "present");
            return new HttpScanFacade(base, token);
        }
        if (environment.acceptsProfiles(Profiles.of("mock"))) {
            log.info("[scan] module scan simule (profil mock)");
            return new MockScanFacade();
        }
        log.warn("[scan] devguard.scan.base-url non renseigne : aucun module scan branche");
        return emptyStub();
    }

    private static ScanFacadePort emptyStub() {
        return new ScanFacadePort() {
            @Override
            public Optional<ScanSummary> getScanSummary(String scanId, String userId) {
                return Optional.empty();
            }

            @Override
            public List<FindingDto> getFindings(String scanId, String userId) {
                return List.of();
            }

            @Override
            public List<ScanSummary> listScans(String userId) {
                return List.of();
            }
        };
    }
}
