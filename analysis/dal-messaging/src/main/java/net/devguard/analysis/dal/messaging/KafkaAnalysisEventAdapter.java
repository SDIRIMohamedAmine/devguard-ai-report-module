package net.devguard.analysis.dal.messaging;

import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@Profile("!mock")
public class KafkaAnalysisEventAdapter implements AnalysisEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(KafkaAnalysisEventAdapter.class);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final String topic;

    public KafkaAnalysisEventAdapter(KafkaTemplate<String, String> kafkaTemplate,
                                     @Value("${devguard.kafka.topic.analysis-completed:analysis-completed}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.topic = topic;
    }

    @Override
    public void publishAnalysisCompleted(String scanId, String status) {
        String payload = String.format(
                "{\"scanId\":\"%s\",\"status\":\"%s\",\"timestamp\":\"%s\"}",
                scanId, status, java.time.Instant.now());

        kafkaTemplate.send(topic, scanId, payload)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        log.error("Échec publication événement analyse terminée pour scan {}", scanId, ex);
                    } else {
                        log.info("Événement analyse terminée publié pour scan {} (topic={})", scanId, topic);
                    }
                });
    }
}
