package net.devguard.analysis.app;

import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.enums.AnalysisStatus;
import net.devguard.analysis.ws.messaging.ScanCompletedConsumer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.kafka.core.KafkaTemplate;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.after;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * §10.2 — flux bout-en-bout : événement « scan terminé » → façade →
 * analyse → rapport en base → publication {@code analysis-completed}.
 *
 * <p>Adaptateurs réels : JPA (SQLite), Caffeine, prompts, PDF.
 * Simulés : module scan, NVD, LLM, RAG, Kafka (aucun broker ni réseau).</p>
 */
@SpringBootTest(properties = {
        "spring.profiles.active=mock",
        // .env local (DotEnvEnvironmentPostProcessor) pointe vers le module scan
        // reel : on force le branchement simule pour un test hors ligne.
        "devguard.scan.base-url=",
        "devguard.scan.grpc-target=",
        "devguard.llm.api-key=test-key",
        "spring.ai.openai.api-key=test-key",
        // Base dediee : ne jamais ouvrir le SQLite de production.
        "spring.datasource.url=jdbc:sqlite:./data/test-analysis.db"
})
class ScanCompletedFlowIntegrationTest {

    private static final String OK_LLM_JSON =
            "{\"explanation\":\"Explication generee.\","
                    + "\"impact\":\"Impact genere.\","
                    + "\"recommendation\":\"Recommandation generee.\","
                    + "\"contextSufficient\":true}";

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @MockBean
    private AnalysisEventPublisher eventPublisher;

    @MockBean
    private LlmGateway llmGateway;

    /** Index vectoriel remplace : pas de Lucene ni d'appel reseau en test. */
    @MockBean
    private KnowledgeIndex knowledgeIndex;

    @Autowired
    private ScanCompletedConsumer consumer;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Test
    @DisplayName("l'événement crée un rapport complet et publie analysis-completed une fois")
    void eventIsStoredAndAnalysisCompletedIsPublished() {
        String scanId = "scan-flow-" + UUID.randomUUID();
        when(llmGateway.generate(any())).thenReturn(
                new LlmGateway.LlmResponse(OK_LLM_JSON, "test-model", true, null));

        String payload = "{\"scanId\":\"" + scanId + "\",\"userId\":\"alice\"}";
        consumer.onScanCompleted(payload);
        // Doublon Kafka : la seconde lecture ne doit rien relancer.
        consumer.onScanCompleted(payload);

        verify(eventPublisher, timeout(15_000))
                .publishAnalysisCompleted(eq(scanId), anyString());
        verify(eventPublisher, after(500).times(1))
                .publishAnalysisCompleted(eq(scanId), anyString());

        ReportEntity report = analysisRepository.findReportByScanId(scanId).orElseThrow();
        assertThat(report.getUserId()).isEqualTo("alice");
        assertThat(report.getStatus()).isEqualTo(AnalysisStatus.COMPLETED);
        assertThat(analysisRepository.findAnalysesByScanId(scanId)).hasSize(7);
    }

    @Test
    @DisplayName("un événement sans userId est ignoré : aucun rapport, aucune publication")
    void eventWithoutUserIdIsIgnored() {
        String scanId = "scan-flow-" + UUID.randomUUID();

        consumer.onScanCompleted("{\"scanId\":\"" + scanId + "\"}");

        assertThat(analysisRepository.findReportByScanId(scanId)).isEmpty();
        verify(eventPublisher, after(500).never())
                .publishAnalysisCompleted(eq(scanId), anyString());
    }
}
