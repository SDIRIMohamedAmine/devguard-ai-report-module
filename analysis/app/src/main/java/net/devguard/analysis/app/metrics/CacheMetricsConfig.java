package net.devguard.analysis.app.metrics;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import net.devguard.analysis.dal.cache.CaffeineCveMetadataAdapter;
import org.springframework.context.annotation.Configuration;

/**
 * Publie les compteurs du cache CVE sur l'actuator (GET /actuator/metrics).
 *
 * <p>{@link CaffeineCveMetadataAdapter#hitCount()} n'est appelé nulle part sans
 * ces jauge : le cache serait "instrumenté" mais invisible en exploitation.
 * Les quatre jauges sont dérivées du même {@code CacheStats}, donc aucune
 * écriture n'est nécessaire pour les maintenir à jour.</p>
 *
 * <p>Pas de {@code @ConditionalOnBean(MeterRegistry.class)} : cette condition
 * est évaluée pendant le parsing des classes de configuration, avant que
 * {@code MeterRegistryAutoConfiguration} ait créé le registre — la jauge
 * serait alors silencieusement abandonnée.</p>
 */
@Configuration
public class CacheMetricsConfig {

    /** Nombre d'entrées servies depuis le cache. */
    public static final String HITS = "devguard.cache.cve.hits";

    /** Nombre d'entrées absentes du cache (aller chercher la source). */
    public static final String MISSES = "devguard.cache.cve.misses";

    /** Taux de réussite, entre 0 et 1. */
    public static final String HIT_RATE = "devguard.cache.cve.hit.rate";

    /** Entrées actuellement résidentes en mémoire. */
    public static final String SIZE = "devguard.cache.cve.size";

    public CacheMetricsConfig(CaffeineCveMetadataAdapter cache, MeterRegistry registry) {
        Gauge.builder(HITS, cache, c -> (double) c.hitCount())
                .description("Reussites du cache de metadonnees CVE")
                .register(registry);
        Gauge.builder(MISSES, cache, c -> (double) c.missCount())
                .description("Echecs du cache de metadonnees CVE")
                .register(registry);
        Gauge.builder(HIT_RATE, cache, CaffeineCveMetadataAdapter::hitRate)
                .description("Taux de reussite du cache de metadonnees CVE")
                .register(registry);
        Gauge.builder(SIZE, cache, c -> (double) c.estimatedSize())
                .description("Entrees actuellement en memoire dans le cache CVE")
                .register(registry);
    }
}
