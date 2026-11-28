package net.devguard.analysis.app;

import net.devguard.analysis.service.impl.ScanFacadePort;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.util.List;
import java.util.Optional;

/**
 * Assemblage : fournit un stub vide de ScanFacadePort tant que le module scan
 * n'est pas câblé. Désactivé en profil mock (MockScanFacade prend le relais).
 */
@Configuration
@Profile("!mock")
public class ScanFacadeStubConfig {

    @Bean
    @ConditionalOnMissingBean(ScanFacadePort.class)
    public ScanFacadePort scanFacadePort() {
        return new ScanFacadePort() {
            @Override
            public Optional<ScanSummary> getScanSummary(String scanId) {
                return Optional.empty();
            }

            @Override
            public List<FindingDto> getFindings(String scanId) {
                return List.of();
            }
        };
    }
}
