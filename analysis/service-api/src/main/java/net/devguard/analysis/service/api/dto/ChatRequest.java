package net.devguard.analysis.service.api.dto;

import java.util.List;

/**
 * Requête de conversation envoyée à l'assistant IA.
 *
 * @param message nouvelle question de l'utilisateur
 * @param history  tours précédents (role = user|assistant), les plus récents en fin
 */
public record ChatRequest(String message, List<ChatTurn> history) {

    public ChatRequest {
        history = history == null ? List.of() : List.copyOf(history);
    }

    public record ChatTurn(String role, String content) {
    }
}
