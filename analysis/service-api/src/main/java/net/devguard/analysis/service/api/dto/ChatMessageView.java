package net.devguard.analysis.service.api.dto;

import java.time.Instant;

/**
 * Un tour de conversation restitué au chargement de la page.
 *
 * @param role      {@code user} ou {@code assistant}
 * @param content   texte du tour
 * @param createdAt horodatage d'enregistrement
 */
public record ChatMessageView(String role, String content, Instant createdAt) {
}
