package net.devguard.analysis.app.mock;

import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * Profil mock : remplace la publication Kafka par un log (pas de broker).
 */
@Configuration
@Profile("mock")
public class MockMessagingConfig {

    private static final Logger log = LoggerFactory.getLogger(MockMessagingConfig.class);

    @Bean
    public AnalysisEventPublisher mockAnalysisEventPublisher() {
        return (scanId, status) ->
                log.info("[MOCK] Événement analyse terminée : scanId={}, status={}", scanId, status);
    }
}
