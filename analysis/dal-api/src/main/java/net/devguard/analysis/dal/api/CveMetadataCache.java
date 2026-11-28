package net.devguard.analysis.dal.api;

import java.util.Optional;

/**
 * Port du cache de métadonnées CVE.
 * Adaptateur : dal-cache (Caffeine).
 */
public interface CveMetadataCache {

    Optional<CachedCveMetadata> get(String cveId);

    void put(String cveId, CachedCveMetadata metadata);

    void evict(String cveId);

    record CachedCveMetadata(
            String cveId,
            String description,
            String cvssScore,
            String lastFetchedAt
    ) {
    }
}
