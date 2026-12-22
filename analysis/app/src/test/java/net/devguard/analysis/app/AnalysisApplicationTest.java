package net.devguard.analysis.app;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.kafka.core.KafkaTemplate;

@SpringBootTest(properties = {
        "devguard.llm.api-key=test-key",
        "spring.ai.openai.api-key=test-key",
        // Base dediee : le contexte de test ne doit jamais ouvrir le fichier
        // SQLite de production (data/analysis.db).
        "spring.datasource.url=jdbc:sqlite:./data/test-analysis.db"
})
class AnalysisApplicationTest {

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @Test
    void contextLoads() {
    }
}