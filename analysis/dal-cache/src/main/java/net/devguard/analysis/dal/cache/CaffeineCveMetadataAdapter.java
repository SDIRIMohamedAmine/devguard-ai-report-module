package net.devguard.analysis.dal.cache;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import net.devguard.analysis.dal.api.CveMetadataCache;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Component
public class CaffeineCveMetadataAdapter implements CveMetadataCache {

    private final Cache<String, CachedCveMetadata> cache;

    public CaffeineCveMetadataAdapter(
            @Value("${devguard.cache.cve.expire-minutes:60}") long expireMinutes,
            @Value("${devguard.cache.cve.max-size:10000}") long maxSize) {
        this.cache = Caffeine.newBuilder()
                .maximumSize(maxSize)
                .expireAfterWrite(Duration.ofMinutes(expireMinutes))
                .build();
    }

    @Override
    public Optional<CachedCveMetadata> get(String cveId) {
        return Optional.ofNullable(cache.getIfPresent(cveId));
    }

    @Override
    public void put(String cveId, CachedCveMetadata metadata) {
        cache.put(cveId, metadata);
    }

    @Override
    public void evict(String cveId) {
        cache.invalidate(cveId);
    }

    public static CachedCveMetadata of(String cveId, String description, String cvssScore) {
        return new CachedCveMetadata(cveId, description, cvssScore, Instant.now().toString());
    }
}
