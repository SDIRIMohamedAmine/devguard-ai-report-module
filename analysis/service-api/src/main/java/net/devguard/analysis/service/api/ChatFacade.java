package net.devguard.analysis.service.api;

import net.devguard.analysis.service.api.dto.ChatRequest;

/**
 * Façade de conversation avec l'assistant IA, adossée à une analyse.
 * Indépendante de REST : le flux est poussé au listener fourni.
 */
public interface ChatFacade {

    /**
     * Répond en streamant les jetons au fur et à mesure.
     * Bloquant : à appeler depuis un thread dédié (pas le thread HTTP).
     *
     * @throws IllegalArgumentException si le scan est inconnu
     */
    void stream(String scanId, ChatRequest request, ChatStreamListener listener);

    /** Receveur du flux. Une seule des méthodes terminales est appelée. */
    interface ChatStreamListener {
        void onToken(String token);

        void onComplete();

        void onError(String message);
    }
}
