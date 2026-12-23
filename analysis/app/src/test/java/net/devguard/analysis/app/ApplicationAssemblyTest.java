package net.devguard.analysis.app;

import io.github.resilience4j.springboot3.circuitbreaker.autoconfigure.CircuitBreakerProperties;
import io.github.resilience4j.springboot3.retry.autoconfigure.RetryProperties;
import net.devguard.analysis.app.mock.MockCveContextSource;
import net.devguard.analysis.app.mock.MockScanFacade;
import net.devguard.analysis.dal.ai.FilePromptSource;
import net.devguard.analysis.dal.ai.SpringAiLlmAdapter;
import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.CveContextSource;
import net.devguard.analysis.dal.api.CveMetadataCache;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.dal.api.PromptSource;
import net.devguard.analysis.dal.api.ReportRenderer;
import net.devguard.analysis.dal.api.ReportRepository;
import net.devguard.analysis.dal.cache.CaffeineCveMetadataAdapter;
import net.devguard.analysis.dal.jpa.JpaAnalysisAdapter;
import net.devguard.analysis.dal.jpa.JpaReportAdapter;
import net.devguard.analysis.dal.messaging.KafkaAnalysisEventAdapter;
import net.devguard.analysis.dal.pdf.OpenPdfReportRenderer;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.impl.ScanFacadePort;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * §10.2 — assemblage {@code app} : pour chaque port, l'adaptateur effectivement
 * câblé est celui attendu pour le profil actif (ici {@code mock}, sans broker
 * Kafka ni module scan réel).
 */
@SpringBootTest(properties = {
        "spring.profiles.active=mock",
        // .env local (DotEnvEnvironmentPostProcessor) pointe vers le module scan
        // reel : on force le branchement simule pour un test hors ligne.
        "devguard.scan.base-url=",
        "devguard.scan.grpc-target=",
        "devguard.llm.api-key=test-key",
        "spring.ai.openai.api-key=test-key",
        "spring.datasource.url=jdbc:sqlite:./data/test-analysis.db"
})
class ApplicationAssemblyTest {

    @Autowired
    private ApplicationContext ctx;

    @Test
    @DisplayName("chaque port de dal-api est satisfait par l'adaptateur attendu")
    void everyPortIsWiredToItsAdapter() {
        assertThat(ctx.getBean(AnalysisRepository.class)).isInstanceOf(JpaAnalysisAdapter.class);
        assertThat(ctx.getBean(ReportRepository.class)).isInstanceOf(JpaReportAdapter.class);
        assertThat(ctx.getBean(CveMetadataCache.class)).isInstanceOf(CaffeineCveMetadataAdapter.class);
        assertThat(ctx.getBean(LlmGateway.class)).isInstanceOf(SpringAiLlmAdapter.class);
        assertThat(ctx.getBean(ReportRenderer.class)).isInstanceOf(OpenPdfReportRenderer.class);
        assertThat(ctx.getBean(PromptSource.class)).isInstanceOf(FilePromptSource.class);
    }

    @Test
    @DisplayName("profil mock : façade scan simulée et publication Kafka remplacée")
    void mockProfileSelectsSimulatedAdapters() {
        assertThat(ctx.getBean(ScanFacadePort.class)).isInstanceOf(MockScanFacade.class);
        assertThat(ctx.getBean(CveContextSource.class)).isInstanceOf(MockCveContextSource.class);
        assertThat(ctx.getBean(AnalysisEventPublisher.class))
                .isNotInstanceOf(KafkaAnalysisEventAdapter.class);
    }

    @Test
    @DisplayName("un seul KnowledgeIndex, selon devguard.rag.store")
    void knowledgeIndexIsSingular() {
        assertThat(ctx.getBean(KnowledgeIndex.class)).isNotNull();
        assertThat(ctx.getBeansOfType(KnowledgeIndex.class)).hasSize(1);
    }

    @Test
    @DisplayName("la façade analysis est exposée (spec 4.2)")
    void analysisFacadeIsPublished() {
        assertThat(ctx.getBean(AnalysisFacade.class)).isNotNull();
    }

    @Test
    @DisplayName("politiques Resilience4j nvd, llm et scanService enregistrées (spec 7)")
    void resiliencePoliciesAreRegistered() {
        CircuitBreakerProperties breakers = ctx.getBean(CircuitBreakerProperties.class);
        RetryProperties retries = ctx.getBean(RetryProperties.class);

        assertThat(breakers.getInstances()).containsKeys("nvd", "llm", "scanService");
        assertThat(retries.getInstances()).containsKey("scanService");
    }
}
