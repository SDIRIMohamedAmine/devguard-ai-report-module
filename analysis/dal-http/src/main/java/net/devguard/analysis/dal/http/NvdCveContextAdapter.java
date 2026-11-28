package net.devguard.analysis.dal.http;

import net.devguard.analysis.dal.api.CveContextSource;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Optional;

@Component
@Profile("!mock")
public class NvdCveContextAdapter implements CveContextSource {

    private static final Logger log = LoggerFactory.getLogger(NvdCveContextAdapter.class);

    private final RestClient restClient;

    public NvdCveContextAdapter(
            @Value("${devguard.nvd.base-url:https://services.nvd.nist.gov/rest/json/cves/2.0}") String baseUrl) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
    }

    @Override
    @CircuitBreaker(name = "nvd", fallbackMethod = "fetchContextFallback")
    @Retry(name = "nvd")
    public Optional<CveContext> fetchContext(String cveId) {
        try {
            NvdResponse response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/{cveId}")
                            .build(cveId))
                    .retrieve()
                    .body(NvdResponse.class);

            if (response == null || response.vulnerabilities() == null || response.vulnerabilities().isEmpty()) {
                return Optional.empty();
            }

            NvdVulnerability vuln = response.vulnerabilities().get(0).cve();
            if (vuln == null) {
                return Optional.empty();
            }

            String description = vuln.descriptions() == null || vuln.descriptions().isEmpty()
                    ? null
                    : vuln.descriptions().get(0).value();

            String cvssScore = null;
            String cvssVector = null;
            // TODO: parser les métriques CVSS (3.1 / 3.0 / 2.0) selon le schéma NVD complet

            List<String> references = vuln.references() == null
                    ? List.of()
                    : vuln.references().stream().map(NvdReference::url).toList();

            return Optional.of(new CveContext(
                    vuln.id(),
                    description,
                    cvssScore,
                    cvssVector,
                    references,
                    vuln.published(),
                    vuln.lastModified()
            ));
        } catch (Exception e) {
            log.warn("Erreur lors de la récupération NVD pour {}: {}", cveId, e.getMessage());
            throw e;
        }
    }

    Optional<CveContext> fetchContextFallback(String cveId, Throwable t) {
        log.warn("Circuit breaker/retry NVD ouvert pour {}", cveId);
        return Optional.empty();
    }

    // --- DTOs de réponse NVD (simplifiés) ---

    record NvdResponse(List<NvdVulnerabilityWrapper> vulnerabilities) {
    }

    record NvdVulnerabilityWrapper(NvdVulnerability cve) {
    }

    record NvdVulnerability(
            String id,
            String published,
            String lastModified,
            List<NvdDescription> descriptions,
            List<NvdReference> references
    ) {
    }

    record NvdDescription(String lang, String value) {
    }

    record NvdReference(String url) {
    }
}
