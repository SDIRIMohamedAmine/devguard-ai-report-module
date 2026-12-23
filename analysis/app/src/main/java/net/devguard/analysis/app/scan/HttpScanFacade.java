package net.devguard.analysis.app.scan;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import net.devguard.analysis.service.impl.ScanFacadePort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

/**
 * Façade HTTP vers le module scan (Module D), joignable via Tailscale.
 *
 * Endpoints consommés (contrat "contract") :
 *   GET {base}/contract/scans                    (catalogue pour le sélecteur)
 *   GET {base}/contract/scans/{scanId}/summary
 *   GET {base}/contract/scans/{scanId}/findings
 *
 * Authentification : l'en-tête {@code X-Scanner-Token} est envoyé sur chaque
 * requête lorsque {@code devguard.scan.token} est renseigné. Sans jeton, le
 * module scan répond 401 ({@code Missing or invalid X-Scanner-Token header}).
 *
 * Règles :
 *   - 404 = scan inconnu -> Optional.empty() / liste vide
 *   - 401 -> IllegalStateException avec consigne sur devguard.scan.token
 *   - erreur réseau -> IllegalStateException (message explicite sur l'URL de base)
 *   - tout autre code HTTP -> IllegalStateException
 */
public class HttpScanFacade implements ScanFacadePort {

    static final String SCANNER_TOKEN_HEADER = "X-Scanner-Token";

    private static final Logger log = LoggerFactory.getLogger(HttpScanFacade.class);

    private final String baseUrl;
    private final RestClient restClient;

    public HttpScanFacade(String baseUrl) {
        this(baseUrl, "", Duration.ofSeconds(5), Duration.ofSeconds(30));
    }

    public HttpScanFacade(String baseUrl, String scannerToken) {
        this(baseUrl, scannerToken, Duration.ofSeconds(5), Duration.ofSeconds(30));
    }

    public HttpScanFacade(String baseUrl, Duration connectTimeout, Duration readTimeout) {
        this(baseUrl, "", connectTimeout, readTimeout);
    }

    public HttpScanFacade(String baseUrl, String scannerToken, Duration connectTimeout, Duration readTimeout) {
        this.baseUrl = trimTrailingSlashes(baseUrl);
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(connectTimeout);
        factory.setReadTimeout(readTimeout);
        RestClient.Builder builder = RestClient.builder().requestFactory(factory);
        String token = scannerToken == null ? "" : scannerToken.trim();
        if (!token.isEmpty()) {
            builder.defaultHeader(SCANNER_TOKEN_HEADER, token);
        }
        this.restClient = builder.build();
        log.info("[scan] façade HTTP du module scan : {} ({} : {})", this.baseUrl,
                SCANNER_TOKEN_HEADER, token.isEmpty() ? "absent" : "present");
    }

    @Override
    @CircuitBreaker(name = "scanService")
    @Retry(name = "scanService")
    public Optional<ScanSummary> getScanSummary(String scanId) {
        try {
            ScanSummary summary = restClient.get()
                    .uri(contractUri(scanId, "summary"))
                    .retrieve()
                    .body(ScanSummary.class);
            return Optional.ofNullable(summary);
        } catch (RestClientResponseException e) {
            if (isNotFound(e)) {
                log.debug("[scan] summary 404 pour {}", scanId);
                return Optional.empty();
            }
            throw unexpected("summary", scanId, e);
        } catch (ResourceAccessException e) {
            throw unreachable(e);
        }
    }

    @Override
    @CircuitBreaker(name = "scanService")
    @Retry(name = "scanService")
    public List<FindingDto> getFindings(String scanId) {
        try {
            FindingDto[] findings = restClient.get()
                    .uri(contractUri(scanId, "findings"))
                    .retrieve()
                    .body(FindingDto[].class);
            return findings == null ? List.of() : Arrays.asList(findings);
        } catch (RestClientResponseException e) {
            if (isNotFound(e)) {
                log.debug("[scan] findings 404 pour {}", scanId);
                return List.of();
            }
            throw unexpected("findings", scanId, e);
        } catch (ResourceAccessException e) {
            throw unreachable(e);
        }
    }

    @Override
    @CircuitBreaker(name = "scanService")
    @Retry(name = "scanService")
    public List<ScanSummary> listScans() {
        try {
            ScanSummary[] scans = restClient.get()
                    .uri(catalogUri())
                    .retrieve()
                    .body(ScanSummary[].class);
            return scans == null ? List.of() : Arrays.asList(scans);
        } catch (RestClientResponseException e) {
            if (isNotFound(e)) {
                return List.of();
            }
            throw unexpectedCatalog(e);
        } catch (ResourceAccessException e) {
            throw unreachable(e);
        }
    }

    /**
     * Construit {base}/contract/scans/{scanId}/{suffix} en conservant le chemin
     * de base (ex. /api) et en encodant chaque segment.
     */
    private java.net.URI contractUri(String scanId, String suffix) {
        return UriComponentsBuilder.fromUriString(baseUrl)
                .pathSegment("contract", "scans", scanId, suffix)
                .build()
                .encode()
                .toUri();
    }

    /** {base}/contract/scans : catalogue des scans (sélecteur de l'interface). */
    private java.net.URI catalogUri() {
        return UriComponentsBuilder.fromUriString(baseUrl)
                .pathSegment("contract", "scans")
                .build()
                .encode()
                .toUri();
    }

    private static boolean isNotFound(RestClientResponseException e) {
        return e.getStatusCode().value() == 404;
    }

    private static IllegalStateException unexpected(String endpoint, String scanId,
                                                    RestClientResponseException e) {
        int status = e.getStatusCode().value();
        String message = "Module scan : HTTP " + status + " sur " + endpoint + " pour " + scanId;
        if (status == 401 || status == 403) {
            message += " - en-tete " + SCANNER_TOKEN_HEADER + " absent ou refuse ; "
                    + "renseignez devguard.scan.token (SCAN_MODULE_TOKEN)";
        }
        log.error("[scan] {}", message);
        return new IllegalStateException(message, e);
    }

    /** Variante catalogue : pas de scanId, l'endpoint listerait les scans. */
    private static IllegalStateException unexpectedCatalog(RestClientResponseException e) {
        int status = e.getStatusCode().value();
        String message = "Module scan : HTTP " + status + " sur catalogue /contract/scans";
        if (status == 401 || status == 403) {
            message += " - en-tete " + SCANNER_TOKEN_HEADER + " absent ou refuse ; "
                    + "renseignez devguard.scan.token (SCAN_MODULE_TOKEN)";
        }
        log.error("[scan] {}", message);
        return new IllegalStateException(message, e);
    }

    private IllegalStateException unreachable(ResourceAccessException e) {
        String message = "Module scan injoignable (" + baseUrl + ") : " + rootCauseMessage(e);
        log.error("[scan] {}", message);
        return new IllegalStateException(message, e);
    }

    private static String rootCauseMessage(Throwable e) {
        Throwable cause = e;
        while (cause.getCause() != null && cause.getCause() != cause) {
            cause = cause.getCause();
        }
        String message = cause.getMessage();
        return message == null ? cause.getClass().getSimpleName() : message;
    }

    private static String trimTrailingSlashes(String url) {
        String trimmed = url == null ? "" : url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }
}
