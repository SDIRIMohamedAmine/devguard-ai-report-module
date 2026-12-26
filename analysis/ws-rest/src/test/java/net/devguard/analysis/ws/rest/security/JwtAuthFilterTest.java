package net.devguard.analysis.ws.rest.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.ws.rest.AnalysisRestController;
import net.devguard.analysis.ws.rest.CorsConfig;
import net.devguard.analysis.ws.rest.ScanNotificationController;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.filter.CorsFilter;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Le filtre est monté à la main sur le MockMvc standalone : les tests du
 * contrôleur lui-même restent anonymes, et ici on vérifie le contrat d'accès.
 */
class JwtAuthFilterTest {

    private static final String SECRET = "secret-de-test-tres-long-0123456789";
    private static final String KNOWN = "scan-001";
    private static final String ORIGIN = "http://localhost:4200";

    private AnalysisFacade analysisFacade;
    private MockMvc mockMvc;
    private JwtAuthFilter filter;

    @BeforeEach
    void setUp() {
        analysisFacade = mock(AnalysisFacade.class);
        AnalysisRestController controller =
                new AnalysisRestController(analysisFacade, mock(ChatFacade.class), new ObjectMapper(), "");
        filter = new JwtAuthFilter(SECRET, new ObjectMapper());
        mockMvc = MockMvcBuilders.standaloneSetup(controller).addFilters(filter).build();
    }

    private void knownScan() {
        when(analysisFacade.getStatus(anyString(), any()))
                .thenAnswer(inv -> Optional.of(
                        new AnalysisStatusView(inv.getArgument(0), "COMPLETED", null)));
    }

    @Test
    @DisplayName("Sans Authorization : 401, le contrôleur n'est jamais atteint")
    void missingTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/analyses/" + KNOWN))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("WWW-Authenticate", "Bearer realm=\"devguard\""));

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Jeton valide : 200 et sujet exposé aux contrôleurs")
    void validTokenPassesThrough() throws Exception {
        knownScan();

        MvcResult result = mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(SECRET, "alice", future())))
                .andExpect(status().isOk())
                .andReturn();

        assertEquals("alice", result.getRequest().getAttribute(JwtAuthFilter.USER_ATTRIBUTE));
    }

    @Test
    @DisplayName("Signature falsifiée : 401")
    void tamperedSignatureReturns401() throws Exception {
        knownScan();
        String[] parts = mint(SECRET, "alice", future()).split("\\.");
        String forged = parts[0] + "." + Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString("{\"sub\":\"mallory\"}".getBytes(StandardCharsets.UTF_8)) + "." + parts[2];

        mockMvc.perform(get("/api/analyses/" + KNOWN).header("Authorization", "Bearer " + forged))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Jeton expiré : 401")
    void expiredTokenReturns401() throws Exception {
        knownScan();

        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(SECRET, "alice", past())))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Mauvais algorithme (non HS256) : 401 même avec une signature correcte")
    void wrongAlgorithmReturns401() throws Exception {
        knownScan();
        String header = b64("{\"alg\":\"HS512\",\"typ\":\"JWT\"}");
        String payload = b64("{\"sub\":\"alice\"}");
        String body = header + "." + payload;
        String token = body + "." + sign(SECRET, body);

        mockMvc.perform(get("/api/analyses/" + KNOWN).header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Secret absent : l'API reste ouverte (prototype, tests, CI)")
    void disabledFilterAllowsAnonymous() throws Exception {
        knownScan();
        JwtAuthFilter disabled = new JwtAuthFilter("  ", new ObjectMapper());
        assertFalse(disabled.isEnabled());

        MockMvc anonymous = MockMvcBuilders.standaloneSetup(
                        new AnalysisRestController(analysisFacade, mock(ChatFacade.class), new ObjectMapper(), ""))
                .addFilters(disabled)
                .build();

        anonymous.perform(get("/api/analyses/" + KNOWN)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Préflight OPTIONS et chemins hors /api ne sont pas filtrés")
    void preflightAndNonApiPathsAreNotFiltered() {
        assertTrue(filter.shouldNotFilter(request("OPTIONS", "/api/analyses/" + KNOWN)));
        assertTrue(filter.shouldNotFilter(request("GET", "/actuator/health")));
        assertFalse(filter.shouldNotFilter(request("GET", "/api/analyses/" + KNOWN)));
    }

    @Test
    @DisplayName("La notification du module scan contourne le filtre JWT")
    void scanNotificationPathIsNotFiltered() {
        assertTrue(filter.shouldNotFilter(
                request("POST", JwtAuthFilter.SCAN_NOTIFICATION_PATH)));
        // Toutes les autres routes /api restent protégées.
        assertFalse(filter.shouldNotFilter(request("POST", "/api/analyses/" + KNOWN)));
    }

    @Test
    @DisplayName("Notification de scan : le filtre laisse passer, X-Scanner-Token décide")
    void scanNotificationIsAuthenticatedByScannerToken() throws Exception {
        ScanNotificationController notification =
                new ScanNotificationController(analysisFacade, "jeton-partage");
        MockMvc withNotification = MockMvcBuilders.standaloneSetup(notification)
                .addFilters(filter)
                .build();

        withNotification.perform(post(JwtAuthFilter.SCAN_NOTIFICATION_PATH)
                        .header("X-Scanner-Token", "jeton-partage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"scanId\":\"scan-007\",\"userId\":\"alice\"}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.scanId").value("scan-007"));

        verify(analysisFacade).requestAnalysis("scan-007", "alice");

        // Sans le jeton du module scan, c'est le contrôleur qui répond 401,
        // pas le filtre JWT : la preuve que la route est bien atteinte.
        withNotification.perform(post(JwtAuthFilter.SCAN_NOTIFICATION_PATH)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"scanId\":\"scan-007\",\"userId\":\"alice\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error")
                        .value("Missing or invalid X-Scanner-Token header"));

        verify(analysisFacade, times(1)).requestAnalysis(anyString(), anyString());
    }

    @Test
    @DisplayName("devguard.scan.token non configuré : tout est refusé (fail closed)")
    void unconfiguredScannerTokenRejectsEverything() throws Exception {
        ScanNotificationController notification =
                new ScanNotificationController(analysisFacade, "  ");
        MockMvc unconfigured = MockMvcBuilders.standaloneSetup(notification).build();

        unconfigured.perform(post(JwtAuthFilter.SCAN_NOTIFICATION_PATH)
                        .header("X-Scanner-Token", "n'importe-quel-jeton")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"scanId\":\"scan-007\",\"userId\":\"alice\"}"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("CORS avant auth : le préflight passe sans jeton et porte les en-têtes CORS")
    void corsRunsBeforeAuth() throws Exception {
        knownScan();
        MockMvc withCors = MockMvcBuilders.standaloneSetup(
                        new AnalysisRestController(analysisFacade, mock(ChatFacade.class), new ObjectMapper(), ""))
                .addFilters(corsFilter(), new JwtAuthFilter(SECRET, new ObjectMapper()))
                .build();

        withCors.perform(options("/api/analyses/" + KNOWN)
                        .header("Origin", ORIGIN)
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", ORIGIN));
    }

    @Test
    @DisplayName("Une 401 reçoit quand même les en-têtes CORS (sinon le navigateur masque l'erreur)")
    void unauthorizedResponseCarriesCorsHeaders() throws Exception {
        knownScan();
        MockMvc withCors = MockMvcBuilders.standaloneSetup(
                        new AnalysisRestController(analysisFacade, mock(ChatFacade.class), new ObjectMapper(), ""))
                .addFilters(corsFilter(), new JwtAuthFilter(SECRET, new ObjectMapper()))
                .build();

        withCors.perform(get("/api/analyses/" + KNOWN).header("Origin", ORIGIN))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Access-Control-Allow-Origin", ORIGIN));
    }

    private jakarta.servlet.Filter corsFilter() {
        FilterRegistrationBean<CorsFilter> registration =
                new CorsConfig(ORIGIN).corsFilterRegistration();
        return registration.getFilter();
    }

    private static org.springframework.mock.web.MockHttpServletRequest request(
            String method, String path) {
        return new org.springframework.mock.web.MockHttpServletRequest(method, path);
    }

    // --- fabrication des jetons (même HMAC que le filtre) ---

    private static long future() {
        return System.currentTimeMillis() / 1000 + 600;
    }

    private static long past() {
        return System.currentTimeMillis() / 1000 - 60;
    }

    private static String mint(String secret, String sub, long exp) throws Exception {
        String body = b64("{\"alg\":\"HS256\",\"typ\":\"JWT\"}") + "."
                + b64("{\"sub\":\"" + sub + "\",\"exp\":" + exp + "}");
        return body + "." + sign(secret, body);
    }

    private static String sign(String secret, String body) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return b64(mac.doFinal(body.getBytes(StandardCharsets.US_ASCII)));
    }

    private static String b64(String text) {
        return b64(text.getBytes(StandardCharsets.UTF_8));
    }

    private static String b64(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /** Le contrôle d'accès n'écrit pas de corps métier : on vérifie le type au besoin. */
    @Test
    @DisplayName("La 401 est en JSON")
    void unauthorizedIsJson() throws Exception {
        mockMvc.perform(get("/api/analyses/" + KNOWN).accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }
}
