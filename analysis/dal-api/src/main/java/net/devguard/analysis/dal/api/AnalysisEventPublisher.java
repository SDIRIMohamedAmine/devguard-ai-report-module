package net.devguard.analysis.dal.api;

/**
 * Port de publication des événements de fin d'analyse.
 * Adaptateur : dal-messaging (Kafka).
 */
public interface AnalysisEventPublisher {

    void publishAnalysisCompleted(String scanId, String status);

    record AnalysisCompletedEvent(
            String scanId,
            String status,
            String timestamp
    ) {
    }
}
