package net.devguard.analysis.app;

import java.util.UUID;
import net.devguard.analysis.dal.api.AnalysisEventPublisher;
import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.infra.entity.ReportEntity;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.after;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * POST /api/analysis/scan-completed — notification du module scan (Module D).
 *
 * <p>Adaptateurs réels : JPA (SQLite), façade du module scan simulée.
 * Simulés : NVD, LLM, RAG, Kafka. Le filtre JWT est actif (secret partagé
 * renseigné) pour prouver que la route n'a pas besoin de jeton
 * utilisateur : elle est authentifiée par {@code X-Scanner-Token}.</p>
 */
@SpringBootTest(properties = {
        "spring.profiles.active=mock",
        // .env local (DotEnvEnvironmentPostProcessor) pointe vers le module
        // scan réel : on force le branchement simulé pour un test hors ligne.
        "devguard.scan.base-url=",
        "devguard.scan.grpc-target=",
        "devguard.scan.token=test-scanner-token",
        // JWT activé : la route doit contourner le filtre (voir JwtAuthFilter).
        "devguard.security.shared-secret=test-shared-secret",
        "devguard.llm.api-key=test-key",
        "spring.ai.openai.api-key=test-key",
        // Base dédiée : ne jamais ouvrir le SQLite de production.
        "spring.datasource.url=jdbc:sqlite:./data/test-notification.db"
})
@AutoConfigureMockMvc
class ScanNotificationIntegrationTest {

    private static final String SCANNER_TOKEN = "test-scanner-token";

    private static final String OK_LLM_JSON =
            "{\"explanation\":\"Explication generee.\","
                    + "\"impact\":\"Impact genere.\","
                    + "\"recommendation\":\"Recommandation generee.\","
                    + "\"contextSufficient\":true}";

    @MockBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @MockBean
    private AnalysisEventPublisher eventPublisher;

    @MockBean
    private LlmGateway llmGateway;

    @MockBean
    private KnowledgeIndex knowledgeIndex;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AnalysisRepository analysisRepository;

    private static String body(String scanId, String userId) {
        return userId == null
                ? "{\"scanId\":\"" + scanId + "\"}"
                : "{\"scanId\":\"" + scanId + "\",\"userId\":\"" + userId + "\"}";
    }

    @Test
    @DisplayName("X-Scanner-Token valide -> 202 et rapport stocké avant la réponse")
    void acceptedWhenScannerTokenMatches() throws Exception {
        String scanId = "scan-http-" + UUID.randomUUID();

        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", SCANNER_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, "alice")))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.scanId").value(scanId))
                .andExpect(jsonPath("$.status").value("ACCEPTED"));

        ReportEntity report = analysisRepository.findReportByScanId(scanId).orElseThrow();
        assertThat(report.getUserId()).isEqualTo("alice");
    }

    @Test
    @DisplayName("X-Scanner-Token absent -> 401 du contrôleur (pas du filtre JWT)")
    void missingScannerTokenGives401() throws Exception {
        String scanId = "scan-http-" + UUID.randomUUID();

        mockMvc.perform(post("/api/analysis/scan-completed")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, "alice")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error")
                        .value("Missing or invalid X-Scanner-Token header"));

        assertThat(analysisRepository.findReportByScanId(scanId))
                .isEmpty();
    }

    @Test
    @DisplayName("X-Scanner-Token erroné -> 401")
    void wrongScannerTokenGives401() throws Exception {
        String scanId = "scan-http-" + UUID.randomUUID();

        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", "pas-le-bon")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, "alice")))
                .andExpect(status().isUnauthorized());

        assertThat(analysisRepository.findReportByScanId(scanId))
                .isEmpty();
    }

    @Test
    @DisplayName("scanId absent -> 400")
    void missingScanIdGives400() throws Exception {
        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", SCANNER_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":\"alice\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("scanId manquant"));
    }

    @Test
    @DisplayName("userId absent du corps et de l'en-tête -> 400")
    void missingUserIdGives400() throws Exception {
        String scanId = "scan-http-" + UUID.randomUUID();

        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", SCANNER_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, null)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("userId manquant"));

        assertThat(analysisRepository.findReportByScanId(scanId))
                .isEmpty();
    }

    @Test
    @DisplayName("userId absent du corps -> repli sur l'en-tête X-User-Id")
    void userIdFallsBackToHeader() throws Exception {
        String scanId = "scan-http-" + UUID.randomUUID();

        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", SCANNER_TOKEN)
                        .header("X-User-Id", "bob")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, null)))
                .andExpect(status().isAccepted());

        ReportEntity report = analysisRepository.findReportByScanId(scanId).orElseThrow();
        assertThat(report.getUserId()).isEqualTo("bob");
    }

    @Test
    @DisplayName("Notification rejouée : un seul rapport, une seule analyse publiée")
    void duplicateNotificationRunsAnalysisOnce() throws Exception {
        String scanId = "scan-http-" + UUID.randomUUID();
        when(llmGateway.generate(any())).thenReturn(
                new LlmGateway.LlmResponse(OK_LLM_JSON, "test-model", true, null));

        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", SCANNER_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, "alice")))
                .andExpect(status().isAccepted());
        mockMvc.perform(post("/api/analysis/scan-completed")
                        .header("X-Scanner-Token", SCANNER_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(scanId, "alice")))
                .andExpect(status().isAccepted());

        verify(eventPublisher, timeout(15_000))
                .publishAnalysisCompleted(eq(scanId), anyString());
        verify(eventPublisher, after(500).times(1))
                .publishAnalysisCompleted(eq(scanId), anyString());
    }

    // --- CORS -------------------------------------------------------------------
    // Le navigateur ouvert via l'IP Tailscale porte un Origin que le proxy Vite
    // rejoue tel quel : Spring le juge different de Host: localhost:8080 et
    // applique la liste blanche. Sans motif, chaque appel du reseau
    // d'integration meurt en 403 "Invalid CORS request" avant tout traitement,
    // alors que localhost passe. Les tests ci-dessous chargent la vraie
    // devguard.cors.allowed-origins de application.properties.

    @Test
    @DisplayName("Preflight accepte depuis l'IP Tailscale du poste local")
    void preflightAcceptedFromLocalTailscaleIp() throws Exception {
        mockMvc.perform(options("/api/analyses/scan-010")
                        .header("Origin", "http://100.103.179.38:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin",
                        "http://100.103.179.38:5173"));
    }

    @Test
    @DisplayName("Preflight accepte depuis une IP Tailscale de pair (shell Module A / D)")
    void preflightAcceptedFromTailscalePeer() throws Exception {
        mockMvc.perform(options("/api/analyses/scan-010")
                        .header("Origin", "http://100.107.155.89:4200")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin",
                        "http://100.107.155.89:4200"));
    }

    @Test
    @DisplayName("Preflight accepte depuis un hote Tailscale en HTTPS")
    void preflightAcceptedFromTailscaleHttpsHost() throws Exception {
        mockMvc.perform(options("/api/analyses/scan-010")
                        .header("Origin", "https://desktop-m440lhf.tail2afad0.ts.net")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin",
                        "https://desktop-m440lhf.tail2afad0.ts.net"));
    }

    @Test
    @DisplayName("Preflight refuse depuis une origine hors reseau d'integration")
    void preflightRejectedFromForeignOrigin() throws Exception {
        mockMvc.perform(options("/api/analyses/scan-010")
                        .header("Origin", "http://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
