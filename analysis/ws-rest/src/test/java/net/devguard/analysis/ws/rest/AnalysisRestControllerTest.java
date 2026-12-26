package net.devguard.analysis.ws.rest;

import com.fasterxml.jackson.databind.ObjectMapper;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.ChatMessageView;
import net.devguard.analysis.service.api.dto.ChatRequest;
import net.devguard.analysis.service.api.dto.ScanSummaryView;
import net.devguard.analysis.ws.rest.security.JwtAuthFilter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AnalysisRestControllerTest {

    private AnalysisFacade analysisFacade;
    private ChatFacade chatFacade;
    private MockMvc mockMvc;
    /** Utilisateur de repli simulant devguard.security.dev-user-id (vide = desactive). */
    private String devUserId = "";

    private static final String KNOWN = "scan-001";

    @BeforeEach
    void setUp() {
        analysisFacade = mock(AnalysisFacade.class);
        chatFacade = mock(ChatFacade.class);
        mockMvc = buildMvc();
    }

    private MockMvc buildMvc() {
        AnalysisRestController controller =
                new AnalysisRestController(analysisFacade, chatFacade, new ObjectMapper(), devUserId);
        return MockMvcBuilders.standaloneSetup(controller).build();
    }

    /** Reconfigure l'utilisateur de repli et reconstruit le MockMvc. */
    private void withDevUserId(String userId) {
        this.devUserId = userId;
        this.mockMvc = buildMvc();
    }

    private void knownScan() {
        when(analysisFacade.getStatus(KNOWN, null))
                .thenReturn(Optional.of(new AnalysisStatusView(KNOWN, "COMPLETED", null)));
    }

    @Test
    @DisplayName("Scan inconnu → 404, aucun flux ouvert")
    void unknownScanReturns404() throws Exception {
        when(analysisFacade.getStatus("nope", null)).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/analyses/nope/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"question\"}"))
                .andExpect(status().isNotFound());

        verify(chatFacade, never()).stream(anyString(), any(), any());
    }

    @Test
    @DisplayName("Message vide → 400")
    void blankMessageReturns400() throws Exception {
        knownScan();

        mockMvc.perform(post("/api/analyses/" + KNOWN + "/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"   \"}"))
                .andExpect(status().isBadRequest());

        verify(chatFacade, never()).stream(anyString(), any(), any());
    }

    @Test
    @DisplayName("Le flux SSE émet les événements token puis done")
    void streamsSseTokenThenDone() throws Exception {
        knownScan();
        doAnswer(inv -> {
            ChatFacade.ChatStreamListener listener = inv.getArgument(2);
            listener.onToken("Bon");
            listener.onToken("jour");
            listener.onComplete();
            return null;
        }).when(chatFacade).stream(eq(KNOWN), any(ChatRequest.class), any());

        String body = awaitSseBody(post("/api/analyses/" + KNOWN + "/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"message\":\"explique CVE-2024-6387\"}"), "event:done");

        assertTrue(body.contains("event:token"), "un événement token est attendu : " + body);
        assertTrue(body.contains("Bon"), "le premier jeton manque : " + body);
        assertTrue(body.contains("jour"), "le second jeton manque : " + body);
        assertTrue(body.contains("event:done"), "l'événement done manque : " + body);
        assertFalse(body.contains("event:error"), "aucune erreur attendue : " + body);
    }

    @Test
    @DisplayName("Une erreur du LLM devient un événement error")
    void llmErrorBecomesErrorEvent() throws Exception {
        knownScan();
        doAnswer(inv -> {
            ChatFacade.ChatStreamListener listener = inv.getArgument(2);
            listener.onError("quota dépassé");
            return null;
        }).when(chatFacade).stream(eq(KNOWN), any(ChatRequest.class), any());

        String body = awaitSseBody(post("/api/analyses/" + KNOWN + "/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"message\":\"q\"}"), "event:error");

        assertTrue(body.contains("event:error"), "l'événement error manque : " + body);
        assertTrue(body.contains("quota dépassé"), "le message d'erreur manque : " + body);
    }

    @Test
    @DisplayName("GET /api/scans renvoie le catalogue en JSON")
    void listScansReturnsCatalog() throws Exception {
        when(analysisFacade.listScans(null)).thenReturn(List.of(
                new ScanSummaryView("scan-010", "alpine:3.20", "Trivy 0.76.2",
                        "2026-11-27T20:06:57Z", "TERMINATED")));

        mockMvc.perform(get("/api/scans"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].scanId").value("scan-010"))
                .andExpect(jsonPath("$[0].image").value("alpine:3.20"))
                .andExpect(jsonPath("$[0].status").value("TERMINATED"));
    }

    @Test
    @DisplayName("GET /api/scans : le sujet JWT est transmis au module scan")
    void listScansForwardsCurrentUser() throws Exception {
        when(analysisFacade.listScans("user-42")).thenReturn(List.of());

        mockMvc.perform(get("/api/scans")
                        .requestAttr(JwtAuthFilter.USER_ATTRIBUTE, "user-42"))
                .andExpect(status().isOk());

        verify(analysisFacade).listScans("user-42");
    }

    @Test
    @DisplayName("GET /api/scans : module scan injoignable -> 503 avec l'erreur")
    void listScansUnavailableGives503() throws Exception {
        when(analysisFacade.listScans(null))
                .thenThrow(new IllegalStateException("Module scan injoignable (http://scan)"));

        mockMvc.perform(get("/api/scans"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("Module scan injoignable (http://scan)"));
    }

    @Test
    @DisplayName("Sans jeton, devguard.security.dev-user-id sert d'utilisateur")
    void devUserIdUsedWhenNoJwt() throws Exception {
        withDevUserId("10");
        when(analysisFacade.listScans("10")).thenReturn(List.of());

        mockMvc.perform(get("/api/scans")).andExpect(status().isOk());

        verify(analysisFacade).listScans("10");
    }

    @Test
    @DisplayName("Le sujet JWT l'emporte sur l'utilisateur de repli")
    void jwtSubjectWinsOverDevUserId() throws Exception {
        withDevUserId("10");
        when(analysisFacade.listScans("user-42")).thenReturn(List.of());

        mockMvc.perform(get("/api/scans")
                        .requestAttr(JwtAuthFilter.USER_ATTRIBUTE, "user-42"))
                .andExpect(status().isOk());

        verify(analysisFacade).listScans("user-42");
    }

    @Test
    @DisplayName("POST /api/analyses/{scanId} transmet l'utilisateur de repli")
    void requestAnalysisForwardsDevUserId() throws Exception {
        withDevUserId("10");
        when(analysisFacade.requestAnalysis(KNOWN, "10"))
                .thenReturn(new AnalysisStatusView(KNOWN, "IN_PROGRESS", null));

        mockMvc.perform(post("/api/analyses/" + KNOWN))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        verify(analysisFacade).requestAnalysis(KNOWN, "10");
    }

    @Test
    @DisplayName("POST /api/analyses/{scanId} : scan inconnu -> 404")
    void requestAnalysisUnknownScanGives404() throws Exception {
        when(analysisFacade.requestAnalysis("nope", null))
                .thenThrow(new IllegalArgumentException("scan inconnu"));

        mockMvc.perform(post("/api/analyses/nope")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("POST /api/analyses/{scanId} : module scan injoignable -> 503 avec l'erreur")
    void requestAnalysisUnavailableGives503() throws Exception {
        when(analysisFacade.requestAnalysis(KNOWN, null))
                .thenThrow(new IllegalStateException("Module scan injoignable (http://scan)"));

        mockMvc.perform(post("/api/analyses/" + KNOWN))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("Module scan injoignable (http://scan)"));
    }

    @Test
    @DisplayName("GET /api/analyses/{scanId}/chat restitue la conversation enregistrée")
    void chatHistoryReturnsStoredMessages() throws Exception {
        knownScan();
        when(chatFacade.history(KNOWN)).thenReturn(List.of(
                new ChatMessageView("user", "ma question",
                        Instant.parse("2026-12-23T10:00:00Z")),
                new ChatMessageView("assistant", "ma réponse",
                        Instant.parse("2026-12-23T10:00:05Z"))));

        mockMvc.perform(get("/api/analyses/" + KNOWN + "/chat"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.messages.length()").value(2))
                .andExpect(jsonPath("$.messages[0].role").value("user"))
                .andExpect(jsonPath("$.messages[0].content").value("ma question"))
                .andExpect(jsonPath("$.messages[1].role").value("assistant"))
                .andExpect(jsonPath("$.messages[1].content").value("ma réponse"));
    }

    @Test
    @DisplayName("GET /api/analyses/{scanId}/chat : scan inconnu -> 404, rien lu")
    void chatHistoryUnknownScanReturns404() throws Exception {
        when(analysisFacade.getStatus("nope", null)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/analyses/nope/chat"))
                .andExpect(status().isNotFound());

        verify(chatFacade, never()).history(anyString());
    }

    @Test
    @DisplayName("GET /api/analyses/{scanId}/chat : le sujet JWT filtre les conversations")
    void chatHistoryForwardsCurrentUser() throws Exception {
        when(analysisFacade.getStatus(KNOWN, "user-42"))
                .thenReturn(Optional.of(new AnalysisStatusView(KNOWN, "COMPLETED", null)));
        when(chatFacade.history(KNOWN)).thenReturn(List.of());

        mockMvc.perform(get("/api/analyses/" + KNOWN + "/chat")
                        .requestAttr(JwtAuthFilter.USER_ATTRIBUTE, "user-42"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.messages.length()").value(0));

        verify(analysisFacade).getStatus(KNOWN, "user-42");
    }

    /** MockMvc renvoie avant que le thread de flux n'ait fini : on attend l'événement terminal. */
    private String awaitSseBody(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder request,
                                String terminalMarker) throws Exception {
        MvcResult result = mockMvc.perform(request)
                .andExpect(status().isOk())
                .andReturn();
        String body = "";
        long deadline = System.currentTimeMillis() + 5_000;
        while (System.currentTimeMillis() < deadline) {
            body = result.getResponse().getContentAsString();
            if (body.contains(terminalMarker)) {
                return body;
            }
            Thread.sleep(50);
        }
        return body;
    }
}
