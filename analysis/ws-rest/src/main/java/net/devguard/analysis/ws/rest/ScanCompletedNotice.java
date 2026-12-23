package net.devguard.analysis.ws.rest;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.Map;

/**
 * Notification envoyée par le module scan (Module D) quand un scan
 * utilisateur est terminé ({@code POST /api/analysis/scan-completed}).
 *
 * <p>Format de corps documenté par le module D : {@code scanId} et
 * {@code userId} sont les seuls champs exploités ici, la lecture du détail
 * étant faite auprès du module scan via {@code X-User-Id}. Les autres
 * champs du contrat sont déclarés pour valider le corps reçu ; ils restent
 * ignorés en lecture.</p>
 *
 * <p>{@code userId} peut être absent du corps : le module D accepte alors de
 * l'envoyer dans l'en-tête {@code X-User-Id}, et le contrôleur applique cette
 * règle de repli.</p>
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ScanCompletedNotice(
        String scanId,
        String userId,
        String projectId,
        Long scanRunId,
        Integer attempt,
        String image,
        String status,
        String scannerVersion,
        String completedAt,
        Integer totalFindings,
        Map<String, Integer> severityCounts) {
}
