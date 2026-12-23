package net.devguard.analysis.app.scan;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import net.devguard.analysis.service.grpc.cli.ScanFacadeGrpcClient;
import net.devguard.analysis.service.impl.ScanFacadePort;
import net.devguard.scan.v1.Finding;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

/**
 * Façade gRPC vers le module scan (Module D / Clair), via
 * {@link ScanFacadeGrpcClient} ({@code service-grpc-cli}).
 *
 * <p>Seul point de traduction proto → {@link ScanFacadePort} : cet adaptateur vit
 * dans {@code app}, le seul sous-projet autorisé à voir les classes concrètes
 * (règle Pyramid), exactement comme {@link HttpScanFacade}.</p>
 *
 * <p>Règles, identiques au transport HTTP :</p>
 * <ul>
 *   <li>scan inconnu ({@code NOT_FOUND}) -> {@code Optional.empty()} / liste vide ;</li>
 *   <li>canal coupé / délai dépassé -> {@link IllegalStateException} ;</li>
 *   <li>tout autre statut gRPC -> {@link IllegalStateException}.</li>
 * </ul>
 *
 * <p>Implémente {@link AutoCloseable} : Spring ferme le bean (et donc le canal)
 * à l'arrêt de l'application.</p>
 */
public class GrpcScanFacade implements ScanFacadePort, AutoCloseable {

    private static final Logger log = LoggerFactory.getLogger(GrpcScanFacade.class);

    private final ScanFacadeGrpcClient client;

    public GrpcScanFacade(String target, Duration deadline) {
        this(new ScanFacadeGrpcClient(target, deadline));
    }

    public GrpcScanFacade(ScanFacadeGrpcClient client) {
        this.client = client;
        log.info("[scan] façade gRPC du module scan : {}", client.target());
    }

    /**
     * Le contrat proto du module scan n'expose pas encore d'en-tête
     * {@code X-User-Id} : tant que le module D n'expose pas de gRPC, le
     * transport HTTP ({@link HttpScanFacade}) est celui qui porte
     * l'identification. {@code userId} est donc ignoré ici.
     */
    @Override
    @CircuitBreaker(name = "scanService")
    @Retry(name = "scanService")
    public Optional<ScanSummary> getScanSummary(String scanId, String userId) {
        return client.getScanSummary(scanId).map(GrpcScanFacade::toSummary);
    }

    @Override
    @CircuitBreaker(name = "scanService")
    @Retry(name = "scanService")
    public List<FindingDto> getFindings(String scanId, String userId) {
        return client.getFindings(scanId).stream()
                .map(GrpcScanFacade::toFinding)
                .toList();
    }

    /**
     * Le contrat proto du module scan n'expose aucune rpc de liste
     * (uniquement GetScanSummary / GetFindings) : le sélecteur d'interface
     * affiche alors « aucun scan » et reste saisissable à la main.
     */
    @Override
    public List<ScanSummary> listScans(String userId) {
        log.debug("[scan] pas de rpc ListScans dans le contrat proto : catalogue vide");
        return List.of();
    }

    // ScanSummary est ambiguë : le record du port est hérité de ScanFacadePort,
    // le type proto est donc qualifié complètement.
    private static ScanSummary toSummary(net.devguard.scan.v1.ScanSummary proto) {
        return new ScanSummary(
                proto.getScanId(),
                proto.getImage(),
                proto.getScannerVersion(),
                proto.getScanDate(),
                proto.getStatus());
    }

    private static FindingDto toFinding(Finding proto) {
        return new FindingDto(
                proto.getCveId(),
                proto.getPackageName(),
                proto.getInstalledVersion(),
                proto.hasFixedVersion() ? proto.getFixedVersion() : null,
                proto.getSeverity(),
                proto.hasScannerDescription() ? proto.getScannerDescription() : null,
                proto.hasLayerOrSource() ? proto.getLayerOrSource() : null);
    }

    /** Ferme le canal gRPC. */
    @Override
    public void close() {
        client.close();
    }
}
