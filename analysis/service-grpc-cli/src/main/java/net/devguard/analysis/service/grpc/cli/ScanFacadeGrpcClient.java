package net.devguard.analysis.service.grpc.cli;

import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import net.devguard.scan.v1.Finding;
import net.devguard.scan.v1.GetFindingsRequest;
import net.devguard.scan.v1.GetScanSummaryRequest;
import net.devguard.scan.v1.ScanFacadeGrpc;
import net.devguard.scan.v1.ScanSummary;

import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

/**
 * Client gRPC de la facade {@code ScanFacade} du module scan ("Clair").
 *
 * <p>Contrat : {@code src/main/proto/devguard/scan/v1/scan_facade.proto},
 * miroir de {@code ScanFacadePort} / {@code CLAIR_CONTRACT.md}. Ce client ne
 * depend que de gRPC : la translation vers {@code ScanFacadePort} est faite
 * dans {@code app}, seul endroit ou les classes concretes se rencontrent.</p>
 *
 * <p>Mapping des statuts gRPC :</p>
 * <ul>
 *   <li>{@code NOT_FOUND}      -> {@code Optional.empty()} / liste vide (scan inconnu)</li>
 *   <li>{@code UNAVAILABLE}    -> {@link IllegalStateException} "injoignable"</li>
 *   <li>{@code DEADLINE_EXCEEDED} -> {@link IllegalStateException} "delai depasse"</li>
 *   <li>{@code UNAUTHENTICATED}/{@code PERMISSION_DENIED} -> {@link IllegalStateException}
 *       (le module scan exige {@code X-Scanner-Token} cote HTTP ; cote gRPC il
 *       appliquera sa propre metadata d'authentification)</li>
 *   <li>tout autre statut      -> {@link IllegalStateException}</li>
 * </ul>
 */
public final class ScanFacadeGrpcClient implements AutoCloseable {

    /** Port par defaut du module scan (a surcharger via la cible gRPC). */
    public static final int DEFAULT_PORT = 9090;

    private static final Duration DEFAULT_DEADLINE = Duration.ofSeconds(5);

    private final String target;
    private final Duration deadline;
    private final ManagedChannel channel;
    private final ScanFacadeGrpc.ScanFacadeBlockingStub stub;

    /** @param target cible gRPC {@code host:port} (ex. {@code 100.107.155.89:9090}). */
    public ScanFacadeGrpcClient(String target) {
        this(target, DEFAULT_DEADLINE);
    }

    public ScanFacadeGrpcClient(String target, Duration deadline) {
        if (target == null || target.isBlank()) {
            throw new IllegalArgumentException("cible gRPC du module scan vide");
        }
        this.target = target.trim();
        this.deadline = deadline == null || deadline.isNegative() || deadline.isZero()
                ? DEFAULT_DEADLINE : deadline;
        this.channel = ManagedChannelBuilder.forTarget(this.target)
                .usePlaintext()
                .build();
        this.stub = ScanFacadeGrpc.newBlockingStub(channel);
    }

    /**
     * Canal fourni par l'appelant (tests : canal in-process) — le client ne
     * construit pas le canal mais en reste responsable (fermeture).
     */
    public ScanFacadeGrpcClient(ManagedChannel channel, String target, Duration deadline) {
        if (channel == null) {
            throw new IllegalArgumentException("canal gRPC nul");
        }
        this.channel = channel;
        this.target = target == null || target.isBlank() ? "in-process" : target.trim();
        this.deadline = deadline == null || deadline.isNegative() || deadline.isZero()
                ? DEFAULT_DEADLINE : deadline;
        this.stub = ScanFacadeGrpc.newBlockingStub(channel);
    }

    /** Resume du scan ; {@link Optional#empty()} si le scanId est inconnu. */
    public Optional<ScanSummary> getScanSummary(String scanId) {
        try {
            ScanSummary summary = withDeadline().getScanSummary(
                    GetScanSummaryRequest.newBuilder().setScanId(scanId).build());
            return Optional.ofNullable(summary);
        } catch (StatusRuntimeException e) {
            if (e.getStatus().getCode() == Status.Code.NOT_FOUND) {
                return Optional.empty();
            }
            throw unexpected("summary", scanId, e);
        }
    }

    /** Findings normalises ; liste vide si le scanId est inconnu. */
    public List<Finding> getFindings(String scanId) {
        try {
            var response = withDeadline().getFindings(
                    GetFindingsRequest.newBuilder().setScanId(scanId).build());
            return response.getFindingsList();
        } catch (StatusRuntimeException e) {
            if (e.getStatus().getCode() == Status.Code.NOT_FOUND) {
                return List.of();
            }
            throw unexpected("findings", scanId, e);
        }
    }

    /** Cible gRPC du module scan (diagnostic). */
    public String target() {
        return target;
    }

    private ScanFacadeGrpc.ScanFacadeBlockingStub withDeadline() {
        return stub.withDeadlineAfter(deadline.toMillis(), TimeUnit.MILLISECONDS);
    }

    private IllegalStateException unexpected(String endpoint, String scanId,
                                             StatusRuntimeException e) {
        Status.Code code = e.getStatus().getCode();
        String reason;
        switch (code) {
            case UNAVAILABLE:
                reason = "module scan injoignable (" + target + ") : "
                        + safeMessage(e);
                break;
            case DEADLINE_EXCEEDED:
                reason = "delai depasse (" + deadline.toMillis() + " ms) sur " + target;
                break;
            case UNAUTHENTICATED:
            case PERMISSION_DENIED:
                reason = "authentification refusee par le module scan (" + target
                        + ") ; verifiez la metadata d'identite du appelant";
                break;
            case NOT_FOUND:
                reason = "scan inconnu : " + scanId;
                break;
            default:
                reason = "statut gRPC " + code + " sur " + target + " : " + safeMessage(e);
        }
        String message = "Module scan (gRPC) : " + endpoint + " pour " + scanId
                + " - " + reason;
        return new IllegalStateException(message, e);
    }

    private static String safeMessage(StatusRuntimeException e) {
        String message = e.getStatus().getDescription();
        if (message == null || message.isBlank()) {
            return e.getStatus().getCode().name();
        }
        return message;
    }

    /** Ferme le canal (appeler a la destruction du bean). */
    @Override
    public void close() {
        channel.shutdown();
        try {
            if (!channel.awaitTermination(2, TimeUnit.SECONDS)) {
                channel.shutdownNow();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            channel.shutdownNow();
        }
    }
}
