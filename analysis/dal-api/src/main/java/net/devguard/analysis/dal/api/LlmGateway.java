package net.devguard.analysis.dal.api;

/**
 * Port d'appel au modèle de langage.
 * Adaptateur : dal-ai (Spring AI).
 */
public interface LlmGateway {

    LlmResponse generate(LlmRequest request);

    record LlmRequest(
            String systemPrompt,
            String userPrompt,
            String context
    ) {
    }

    record LlmResponse(
            String content,
            String model,
            boolean success,
            String errorMessage
    ) {
        public static LlmResponse failure(String errorMessage) {
            return new LlmResponse(null, null, false, errorMessage);
        }
    }
}
