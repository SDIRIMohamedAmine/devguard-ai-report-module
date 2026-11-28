package net.devguard.analysis.dal.api;

import java.util.List;
import java.util.Optional;

/**
 * Port d'accès aux sources de contexte CVE (NVD, documentation, avis).
 * Adaptateur : dal-http.
 */
public interface CveContextSource {

    Optional<CveContext> fetchContext(String cveId);

    record CveContext(
            String cveId,
            String description,
            String cvssScore,
            String cvssVector,
            List<String> references,
            String publishedDate,
            String lastModifiedDate
    ) {
        public CveContext {
            references = references == null ? List.of() : List.copyOf(references);
        }
    }
}
