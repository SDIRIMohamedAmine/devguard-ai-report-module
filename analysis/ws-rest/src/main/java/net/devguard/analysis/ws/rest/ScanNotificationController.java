package net.devguard.analysis.ws.rest;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.ws.rest.security.JwtAuthFilter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Point d'entrée du module scan (Module D) : annonce d'un scan utilisateur
 * terminé.
 *
 * <p>{@code POST /api/analysis/scan-completed} — appelé par le module D
 * côté serveur, jamais par le navigateur.</p>
 *
 * <p>Authentification : en-tête {@code X-Scanner-Token}, comparé à
 * {@code devguard.scan.token}. Sans jeton configuré, la route refuse tout
 * (fail closed) : le secret partagé est la seule chose qui distingue ce
 * service-to-service du reste du réseau. Ce chemin est exempté du filtre
 * {@link JwtAuthFilter} puisqu'il ne porte pas de jeton utilisateur.</p>
 *
 * <p>Réponses :</p>
 * <ul>
 *   <li><b>202</b> — rapport stocké, analyse lancée en arrière-plan. La
 *       réponse est envoyée une fois le rapport enregistré
 *       ({@code requestAnalysis} est synchrone jusqu'à la sauvegarde).</li>
 *   <li><b>401</b> — jeton absent ou invalide.</li>
 *   <li><b>400</b> — {@code scanId} ou {@code userId} manquant.</li>
 *   <li><b>404</b> — scan inconnu du module scan ou appartenant à un autre
 *       utilisateur : le module D rejoue la notification (5 s puis 10 s).</li>
 *   <li><b>503</b> — module scan injoignable au moment de la lecture du
 *       résumé ; rejouable.</li>
 * </ul>
 *
 * <p>Idempotence : un envoi répété sur un rapport déjà terminé retourne
 * immédiatement 202 sans relancer l'analyse, ce qui permet la coexistence
 * de cette route avec le consommateur Kafka
 * {@code devguard.scan.completed}.</p>
 */
@RestController
@RequestMapping("/api")
public class ScanNotificationController {

    static final String SCANNER_TOKEN_HEADER = "X-Scanner-Token";
    static final String USER_HEADER = "X-User-Id";

    private static final Logger log = LoggerFactory.getLogger(ScanNotificationController.class);

    private final AnalysisFacade analysisFacade;
    private final String expectedToken;

    public ScanNotificationController(
            AnalysisFacade analysisFacade,
            @Value("${devguard.scan.token:}") String scanToken) {
        this.analysisFacade = analysisFacade;
        this.expectedToken = scanToken == null ? "" : scanToken.trim();
        if (expectedToken.isEmpty()) {
            log.warn(
                    "devguard.scan.token non renseigné : la notification de scan"
                            + " terminé (POST {}) répondra toujours 401",
                    JwtAuthFilter.SCAN_NOTIFICATION_PATH);
        }
    }

    @PostMapping("/analysis/scan-completed")
    public ResponseEntity<?> scanCompleted(
            @RequestHeader(value = SCANNER_TOKEN_HEADER, required = false) String token,
            @RequestHeader(value = USER_HEADER, required = false) String userIdHeader,
            @RequestBody ScanCompletedNotice notice) {

        if (!tokenMatches(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Missing or invalid X-Scanner-Token header"));
        }
        if (notice == null || notice.scanId() == null || notice.scanId().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "scanId manquant"));
        }

        String userId = firstNonBlank(notice.userId(), userIdHeader);
        if (userId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "userId manquant"));
        }

        String scanId = notice.scanId().trim();
        try {
            analysisFacade.requestAnalysis(scanId, userId);
        } catch (IllegalArgumentException e) {
            log.info(
                    "[scan] notification refusée (scan inconnu ou appartenant à"
                            + " un autre utilisateur) : scanId={}, userId={}",
                    scanId, userId);
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            String message =
                    e.getMessage() == null ? "Module scan injoignable" : e.getMessage();
            log.warn("[scan] module scan injoignable pour scanId={} : {}", scanId, message);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", message));
        }

        log.info("[scan] notification acceptée : scanId={}, userId={}", scanId, userId);
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(Map.of("scanId", scanId, "status", "ACCEPTED"));
    }

    /**
     * Comparaison en temps constant du jeton partagé. Jeton non configuré :
     * aucune valeur ne peut être acceptée (fail closed).
     */
    private boolean tokenMatches(String token) {
        if (expectedToken.isEmpty()) {
            return false;
        }
        if (token == null || token.isBlank()) {
            return false;
        }
        return MessageDigest.isEqual(
                expectedToken.getBytes(StandardCharsets.UTF_8),
                token.trim().getBytes(StandardCharsets.UTF_8));
    }

    private static String firstNonBlank(String first, String second) {
        if (first != null && !first.isBlank()) {
            return first.trim();
        }
        if (second != null && !second.isBlank()) {
            return second.trim();
        }
        return null;
    }
}
