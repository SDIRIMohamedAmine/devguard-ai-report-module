package net.devguard.analysis.ws.messaging;

import net.devguard.analysis.service.api.AnalysisFacade;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Consommateur de l'événement « scan terminé ».
 * Appelle la façade du module analysis pour déclencher l'analyse.
 */
@Component
public class ScanCompletedConsumer {

    private static final Logger log = LoggerFactory.getLogger(ScanCompletedConsumer.class);

    private final AnalysisFacade analysisFacade;

    public ScanCompletedConsumer(AnalysisFacade analysisFacade) {
        this.analysisFacade = analysisFacade;
    }

    @KafkaListener(topics = "${devguard.kafka.topic.scan-completed:scan-completed}",
            groupId = "${devguard.kafka.group.analysis:analysis-group}")
    public void onScanCompleted(String payload) {
        String scanId = extractScanId(payload);
        if (scanId == null || scanId.isBlank()) {
            log.warn("Événement scan terminé illisible : {}", payload);
            return;
        }

        log.info("Événement scan terminé reçu pour scan {}", scanId);
        try {
            analysisFacade.requestAnalysis(scanId);
        } catch (Exception e) {
            // L'idempotence de la façade gère les doublons ;
            // en cas d'erreur, on logge — Kafka gérera la relance.
            log.error("Erreur déclenchement analyse pour scan {}", scanId, e);
            throw e;
        }
    }

    private String extractScanId(String payload) {
        if (payload == null) return null;
        // Extraction simple du champ scanId d'un JSON
        int idx = payload.indexOf("\"scanId\"");
        if (idx < 0) {
            // Peut-être que le payload est juste l'identifiant
            return payload.trim();
        }
        int colon = payload.indexOf(':', idx + 8);
        if (colon < 0) return null;
        int start = payload.indexOf('"', colon + 1);
        if (start < 0) return null;
        int end = payload.indexOf('"', start + 1);
        if (end < 0) return null;
        return payload.substring(start + 1, end);
    }
}
