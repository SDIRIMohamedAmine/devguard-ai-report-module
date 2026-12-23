package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.CveContextSource;
import net.devguard.analysis.dal.api.CveMetadataCache;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.infra.entity.FindingRef;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Tests unitaires §10.1 — construction de prompt, validation sortie LLM, cache-aside.
 */
@ExtendWith(MockitoExtension.class)
class RagOrchestratorTest {

    @Mock
    private CveContextSource contextSource;
    @Mock
    private CveMetadataCache metadataCache;
    @Mock
    private KnowledgeIndex knowledgeIndex;
    @Mock
    private LlmGateway llmGateway;

    private RagOrchestrator orchestrator;

    private static final FindingRef FINDING = new FindingRef(
            "CVE-2024-1234", "nginx", "1.24.0", "1.25.3", "HIGH",
            "Heap overflow via crafted request", "layer:sha256:abc");

    private static final CveContextSource.CveContext CONTEXT =
            new CveContextSource.CveContext(
                    "CVE-2024-1234", "NVD description of the flaw", "7.5",
                    "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2024-1234"),
                    "2024-01-01T00:00:00Z", "2024-06-01T00:00:00Z");

    private static final String VALID_JSON = """
            {"explanation":"Le paquet est vulnérable.","impact":"DoS possible.","recommendation":"Passer en 1.25.3.","contextSufficient":true}
            """;

    @BeforeEach
    void setUp() {
        orchestrator = new RagOrchestrator(contextSource, metadataCache, knowledgeIndex, llmGateway,
                new PromptLibrary(name -> Optional.empty()));
    }

    // ── 3. Construction de prompt ──

    @Test
    @DisplayName("prompt système : consignes anti-invention présentes")
    void systemPromptHasAntiInventionRules() {
        stubContextAndLlm(VALID_JSON);

        orchestrator.analyzeFinding("scan-1", FINDING);

        ArgumentCaptor<LlmGateway.LlmRequest> captor =
                ArgumentCaptor.forClass(LlmGateway.LlmRequest.class);
        verify(llmGateway).generate(captor.capture());
        String system = captor.getValue().systemPrompt();

        assertTrue(system.contains("Ne détecte et n'invente JAMAIS"),
                "règle anti-invention manquante");
        assertTrue(system.contains("UNIQUEMENT sur le finding"),
                "contrainte de sources manquante");
        assertTrue(system.contains("JSON"),
                "format de sortie structuré non demandé");
    }

    @Test
    @DisplayName("prompt utilisateur : finding + contexte NVD présents")
    void userPromptContainsFindingAndContext() {
        stubContextAndLlm(VALID_JSON);

        orchestrator.analyzeFinding("scan-1", FINDING);

        ArgumentCaptor<LlmGateway.LlmRequest> captor =
                ArgumentCaptor.forClass(LlmGateway.LlmRequest.class);
        verify(llmGateway).generate(captor.capture());
        String user = captor.getValue().userPrompt();

        assertTrue(user.contains("CVE-2024-1234"));
        assertTrue(user.contains("nginx"));
        assertTrue(user.contains("1.24.0"));
        assertTrue(user.contains("1.25.3"));
        assertTrue(user.contains("Heap overflow"), "description scanner absente");
        assertTrue(user.contains("NVD description"), "contexte NVD absent");
        assertTrue(user.contains("7.5"), "score CVSS absent");
    }

    @Test
    @DisplayName("sans contexte NVD : message explicite dans le prompt")
    void userPromptWithoutContext() {
        when(metadataCache.get("CVE-2024-1234")).thenReturn(Optional.empty());
        when(contextSource.fetchContext("CVE-2024-1234")).thenReturn(Optional.empty());
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(llmGateway.generate(any())).thenReturn(llmOk(VALID_JSON));

        orchestrator.analyzeFinding("scan-1", FINDING);

        ArgumentCaptor<LlmGateway.LlmRequest> captor =
                ArgumentCaptor.forClass(LlmGateway.LlmRequest.class);
        verify(llmGateway).generate(captor.capture());
        assertTrue(captor.getValue().userPrompt()
                .contains("Contexte externe indisponible"));
    }

    // ── 4. Validation de la sortie du LLM ──

    @Test
    @DisplayName("sortie JSON valide → success avec les champs extraits")
    void validJsonSuccess() {
        stubContextAndLlm(VALID_JSON);

        var result = orchestrator.analyzeFinding("scan-1", FINDING);

        assertTrue(result.success());
        assertEquals("Le paquet est vulnérable.", result.explanation());
        assertEquals("DoS possible.", result.impact());
        assertEquals("Passer en 1.25.3.", result.recommendation());
        assertTrue(result.contextSufficient());
        assertEquals("spring-ai", result.modelUsed());
        assertFalse(result.sources().isEmpty(), "citations NVD attendues");
    }

    @Test
    @DisplayName("JSON cassé / illisible → failure")
    void brokenJsonFailure() {
        stubContextAndLlm("ceci n'est pas du json du tout");

        var result = orchestrator.analyzeFinding("scan-1", FINDING);

        assertFalse(result.success());
        assertEquals("Sortie LLM illisible ou incomplète", result.errorMessage());
        assertNull(result.explanation());
    }

    @Test
    @DisplayName("réponse vide du LLM → failure")
    void emptyContentFailure() {
        stubContextAndLlm("");

        var result = orchestrator.analyzeFinding("scan-1", FINDING);

        assertFalse(result.success());
    }

    @Test
    @DisplayName("échec du port LLM → failure propagée")
    void llmGatewayFailure() {
        when(metadataCache.get(any())).thenReturn(Optional.empty());
        when(contextSource.fetchContext(any())).thenReturn(Optional.empty());
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(llmGateway.generate(any()))
                .thenReturn(LlmGateway.LlmResponse.failure("circuit open"));

        var result = orchestrator.analyzeFinding("scan-1", FINDING);

        assertFalse(result.success());
        assertEquals("circuit open", result.errorMessage());
    }

    @Test
    @DisplayName("contextSufficient:false détecté dans la réponse")
    void contextSufficientFalse() {
        String json = """
                {"explanation":"Expl.","impact":"Imp.","recommendation":"Rec.","contextSufficient":false}
                """;
        stubContextAndLlm(json);

        var result = orchestrator.analyzeFinding("scan-1", FINDING);

        assertTrue(result.success());
        assertFalse(result.contextSufficient());
    }

    // ── 5. Cache-aside ──

    @Test
    @DisplayName("cache hit : contexteSource jamais appelé")
    void cacheHitSkipsSource() {
        when(metadataCache.get("CVE-2024-1234")).thenReturn(Optional.of(
                new CveMetadataCache.CachedCveMetadata(
                        "CVE-2024-1234", "Cached desc", "7.5", "2024-01-01T00:00:00Z")));
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(llmGateway.generate(any())).thenReturn(llmOk(VALID_JSON));

        orchestrator.analyzeFinding("scan-1", FINDING);

        verify(contextSource, never()).fetchContext(any());
        verify(metadataCache, never()).put(any(), any());
    }

    @Test
    @DisplayName("cache miss : appel source puis put en cache")
    void cacheMissFetchesAndPuts() {
        when(metadataCache.get("CVE-2024-1234")).thenReturn(Optional.empty());
        when(contextSource.fetchContext("CVE-2024-1234")).thenReturn(Optional.of(CONTEXT));
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(llmGateway.generate(any())).thenReturn(llmOk(VALID_JSON));

        orchestrator.analyzeFinding("scan-1", FINDING);

        verify(contextSource).fetchContext("CVE-2024-1234");
        ArgumentCaptor<CveMetadataCache.CachedCveMetadata> captor =
                ArgumentCaptor.forClass(CveMetadataCache.CachedCveMetadata.class);
        verify(metadataCache).put(eq("CVE-2024-1234"), captor.capture());
        assertEquals("NVD description of the flaw", captor.getValue().description());
        assertEquals("7.5", captor.getValue().cvssScore());
    }

    @Test
    @DisplayName("source indisponible : analyse continue sans contexte")
    void sourceUnavailableStillAnalyzes() {
        when(metadataCache.get(any())).thenReturn(Optional.empty());
        when(contextSource.fetchContext(any())).thenReturn(Optional.empty());
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(llmGateway.generate(any())).thenReturn(llmOk(VALID_JSON));

        var result = orchestrator.analyzeFinding("scan-1", FINDING);

        assertTrue(result.success(), "doit réussir même sans contexte NVD");
    }

    // ── helpers ──

    private void stubContextAndLlm(String llmContent) {
        when(metadataCache.get("CVE-2024-1234")).thenReturn(Optional.empty());
        when(contextSource.fetchContext("CVE-2024-1234")).thenReturn(Optional.of(CONTEXT));
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(llmGateway.generate(any())).thenReturn(llmOk(llmContent));
    }

    private static LlmGateway.LlmResponse llmOk(String content) {
        return new LlmGateway.LlmResponse(content, "test-model", true, null);
    }
}
