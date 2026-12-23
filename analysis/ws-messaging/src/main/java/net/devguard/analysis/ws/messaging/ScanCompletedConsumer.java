package net.devguard.analysis.ws.messaging;

import net.devguard.analysis.service.api.AnalysisFacade;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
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
        String scanId = extractField(payload, "scanId");
        if (scanId == null || scanId.isBlank()) {
            log.warn("Événement scan terminé illisible : {}", payload);
            return;
        }

        // Contexte de log : le motif Logback affiche [scanId=%X{scanId}]
        MDC.put("scanId", scanId);
        try {
            // Sans utilisateur, le rapport n'appartiendrait a personne : impossible
            // de le restreindre ensuite. Le module scan doit inclure userId.
            String userId = extractField(payload, "userId");
            if (userId == null || userId.isBlank()) {
                log.error("Evenement scan terminé sans userId pour scan {} : analyse ignoree. "
                        + "Le module scan doit inclure userId dans le payload.", scanId);
                return;
            }

            log.info("Événement scan terminé reçu pour scan {} (user {})", scanId, userId);
            try {
                analysisFacade.requestAnalysis(scanId, userId);
            } catch (Exception e) {
                // L'idempotence de la façade gère les doublons ;
                // en cas d'erreur, on logge — Kafka gérera la relance.
                log.error("Erreur déclenchement analyse pour scan {}", scanId, e);
                throw e;
            }
        } finally {
            MDC.remove("scanId");
        }
    }

    private String extractField(String payload, String field) {
        if (payload == null) return null;
        // Extraction simple du champ d'un JSON
        int idx = payload.indexOf("\"" + field + "\"");
        if (idx < 0) {
            // Peut-être que le payload est juste l'identifiant
            return field.equals("scanId") ? payload.trim() : null;
        }
        int colon = payload.indexOf(':', idx + field.length() + 2);
        if (colon < 0) return null;
        int start = payload.indexOf('"', colon + 1);
        if (start < 0) return null;
        int end = payload.indexOf('"', start + 1);
        if (end < 0) return null;
        return payload.substring(start + 1, end);
    }
}
