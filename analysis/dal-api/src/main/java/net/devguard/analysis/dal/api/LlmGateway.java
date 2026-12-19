package net.devguard.analysis.dal.api;

/**
 * Port d'appel au modèle de langage.
 * Adaptateur : dal-ai (Spring AI).
 */
public interface LlmGateway {

    LlmResponse generate(LlmRequest request);

    /**
     * Streaming token par token. Le port reste sans type Reactor :
     * l'adaptateur pousse les jetons via le listener puis signale la fin.
     */
    void stream(LlmRequest request, TokenListener listener);

    /** Callback de flux. Appelé depuis le thread qui pilote l'appel LLM. */
    interface TokenListener {
        void onToken(String token);

        void onComplete(String model);

        void onError(String message);
    }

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
