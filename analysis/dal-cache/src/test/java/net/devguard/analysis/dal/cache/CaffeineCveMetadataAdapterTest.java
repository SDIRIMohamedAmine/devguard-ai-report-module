package net.devguard.analysis.dal.cache;

import net.devguard.analysis.dal.api.CveMetadataCache;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CaffeineCveMetadataAdapterTest {

    private CaffeineCveMetadataAdapter cache;

    @BeforeEach
    void setUp() {
        cache = new CaffeineCveMetadataAdapter(60, 100);
    }

    @Test
    @DisplayName("cache miss : get sur clé absente → empty")
    void cacheMiss() {
        Optional<CveMetadataCache.CachedCveMetadata> result = cache.get("CVE-2024-0001");
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("cache miss puis put : get retourne la valeur stockée")
    void cacheMissThenPut() {
        cache.put("CVE-2024-0001", CaffeineCveMetadataAdapter.of(
                "CVE-2024-0001", "Une description", "9.8"));

        Optional<CveMetadataCache.CachedCveMetadata> result = cache.get("CVE-2024-0001");
        assertTrue(result.isPresent());
        assertEquals("CVE-2024-0001", result.get().cveId());
        assertEquals("Une description", result.get().description());
        assertEquals("9.8", result.get().cvssScore());
    }

    @Test
    @DisplayName("cache hit : second get ne nécessite pas de remise à jour")
    void cacheHit() {
        CveMetadataCache.CachedCveMetadata meta = CaffeineCveMetadataAdapter.of(
                "CVE-2024-0002", "Desc", "7.5");
        cache.put("CVE-2024-0002", meta);

        var first = cache.get("CVE-2024-0002");
        var second = cache.get("CVE-2024-0002");

        assertTrue(first.isPresent());
        assertTrue(second.isPresent());
        assertEquals(first.get().description(), second.get().description());
        assertEquals(first.get().lastFetchedAt(), second.get().lastFetchedAt());
    }

    @Test
    @DisplayName("evict : supprime l'entrée")
    void evict() {
        cache.put("CVE-2024-0003", CaffeineCveMetadataAdapter.of(
                "CVE-2024-0003", "Desc", "5.0"));
        assertTrue(cache.get("CVE-2024-0003").isPresent());

        cache.evict("CVE-2024-0003");
        assertTrue(cache.get("CVE-2024-0003").isEmpty());
    }

    @Test
    @DisplayName("clés indépendantes : mettre une clé n'affecte pas une autre")
    void independentKeys() {
        cache.put("CVE-A", CaffeineCveMetadataAdapter.of("CVE-A", "A", "1.0"));
        cache.put("CVE-B", CaffeineCveMetadataAdapter.of("CVE-B", "B", "2.0"));

        assertEquals("A", cache.get("CVE-A").orElseThrow().description());
        assertEquals("B", cache.get("CVE-B").orElseThrow().description());
    }
}
