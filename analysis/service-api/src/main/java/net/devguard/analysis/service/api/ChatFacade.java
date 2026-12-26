package net.devguard.analysis.service.api;

import net.devguard.analysis.service.api.dto.ChatMessageView;
import net.devguard.analysis.service.api.dto.ChatRequest;

import java.util.List;

/**
 * Façade de conversation avec l'assistant IA, adossée à une analyse.
 * Indépendante de REST : le flux est poussé au listener fourni.
 *
 * <p>Les tours sont enregistrés côté serveur au fil de l'eau : {@link #history}
 * les restitue au chargement de la page, donc rafraîchir ne perd rien.</p>
 */
public interface ChatFacade {

    /**
     * Répond en streamant les jetons au fur et à mesure.
     * Bloquant : à appeler depuis un thread dédié (pas le thread HTTP).
     *
     * <p>Enregistre la question avant l'appel au LLM et la réponse une fois le
     * flux terminé.</p>
     *
     * @throws IllegalArgumentException si le scan est inconnu
     */
    void stream(String scanId, ChatRequest request, ChatStreamListener listener);

    /**
     * Conversation déjà enregistrée pour ce rapport, du plus ancien au plus
     * récent. Liste vide si aucune question n'a encore été posée.
     */
    List<ChatMessageView> history(String scanId);

    /** Receveur du flux. Une seule des méthodes terminales est appelée. */
    interface ChatStreamListener {
        void onToken(String token);

        void onComplete();

        void onError(String message);
    }
}
