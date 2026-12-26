package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.infra.entity.ChatMessageEntity;
import net.devguard.analysis.infra.entity.FindingRef;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.ScanRef;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.service.api.dto.ChatMessageView;
import net.devguard.analysis.service.api.dto.ChatRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChatOrchestratorTest {

    private static final String SCAN_ID = "scan-test";

    @Mock
    private AnalysisRepository analysisRepository;
    @Mock
    private KnowledgeIndex knowledgeIndex;
    @Mock
    private LlmGateway llmGateway;

    private ChatOrchestrator orchestrator;

    private final List<String> tokens = new ArrayList<>();
    private String completion;
    private String streamError;

    private final ChatFacade.ChatStreamListener listener = new ChatFacade.ChatStreamListener() {
        @Override
        public void onToken(String token) {
            tokens.add(token);
        }

        @Override
        public void onComplete() {
            completion = "done";
        }

        @Override
        public void onError(String message) {
            streamError = message;
        }
    };

    @BeforeEach
    void setUp() {
        orchestrator = new ChatOrchestrator(analysisRepository, knowledgeIndex, llmGateway,
                new PromptLibrary(name -> Optional.empty()));
        tokens.clear();
        completion = null;
        streamError = null;
    }

    private ReportEntity report() {
        return new ReportEntity(SCAN_ID, new ScanRef("nginx:1.25", "clair 2.13", "2026-11-28"));
    }

    private VulnerabilityAnalysis analysis() {
        FindingRef finding = new FindingRef("CVE-2024-6387", "openssh", "1:8.4p1-5",
                "1:9.8p1-1", "CRITICAL", "Race condition SSH", "layer 3");
        return new VulnerabilityAnalysis(SCAN_ID, finding);
    }

    private void stubLlmEmitting(String... parts) {
        doAnswer(inv -> {
            LlmGateway.TokenListener tl = inv.getArgument(1);
            for (String p : parts) {
                tl.onToken(p);
            }
            tl.onComplete("test-model");
            return null;
        }).when(llmGateway).stream(any(), any());
    }

    @Test
    @DisplayName("Les jetons du LLM sont poussés au listener dans l'ordre")
    void streamsTokensToListener() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of(analysis()));
        stubLlmEmitting("Bonjour", " le ", "monde");

        orchestrator.stream(SCAN_ID, new ChatRequest("explique tout", List.of()), listener);

        assertEquals(List.of("Bonjour", " le ", "monde"), tokens);
        assertEquals("done", completion);
        assertNull(streamError);
    }

    @Test
    @DisplayName("Scan inconnu → IllegalArgumentException (mappe 404/400)")
    void unknownScanThrows() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> orchestrator.stream(SCAN_ID, new ChatRequest("q", List.of()), listener));
        verify(llmGateway, never()).stream(any(), any());
    }

    @Test
    @DisplayName("Message vide → IllegalArgumentException")
    void emptyMessageThrows() {
        assertThrows(IllegalArgumentException.class,
                () -> orchestrator.stream(SCAN_ID, new ChatRequest("   ", List.of()), listener));
        verify(analysisRepository, never()).findReportByScanId(anyString());
    }

    @Test
    @DisplayName("Le contexte du rapport (CVE, image, correction) est injecté dans le prompt système")
    void systemPromptContainsReportContext() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of(analysis()));
        stubLlmEmitting("ok");

        orchestrator.stream(SCAN_ID, new ChatRequest("une question", List.of()), listener);

        ArgumentCaptor<LlmGateway.LlmRequest> captor =
                ArgumentCaptor.forClass(LlmGateway.LlmRequest.class);
        verify(llmGateway).stream(captor.capture(), any());

        String system = captor.getValue().systemPrompt();
        assertTrue(system.contains("CVE-2024-6387"), "prompt système doit citer la CVE");
        assertTrue(system.contains("nginx:1.25"), "prompt système doit citer l'image");
        assertTrue(system.contains("openssh"), "prompt système doit citer le paquet");
        assertTrue(system.contains("1:9.8p1-1"), "prompt système doit citer la version corrigée");
        assertTrue(system.contains("assistant de cybersécurité"),
                "le persona assistant doit être présent");
    }

    @Test
    @DisplayName("L'historique et la question sont placés dans le prompt utilisateur")
    void historyAndQuestionInUserPrompt() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of());
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        stubLlmEmitting("ok");

        List<ChatRequest.ChatTurn> history = List.of(
                new ChatRequest.ChatTurn("user", "question 1"),
                new ChatRequest.ChatTurn("assistant", "réponse 1"));

        orchestrator.stream(SCAN_ID, new ChatRequest("et maintenant ?", history), listener);

        ArgumentCaptor<LlmGateway.LlmRequest> captor =
                ArgumentCaptor.forClass(LlmGateway.LlmRequest.class);
        verify(llmGateway).stream(captor.capture(), any());

        String user = captor.getValue().userPrompt();
        assertTrue(user.contains("question 1"), "l'historique user doit être présent");
        assertTrue(user.contains("réponse 1"), "l'historique assistant doit être présent");
        assertTrue(user.contains("et maintenant ?"), "la question courante doit être présente");
    }

    @Test
    @DisplayName("Un passage RAG pertinent est ajouté au prompt utilisateur")
    void ragPassagesAreIncluded() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of());
        when(knowledgeIndex.search(contains("exploit"), anyInt()))
                .thenReturn(List.of(new KnowledgeIndex.ScoredPassage(
                        "CVE-2024-6387#1", "passage sur regreSSHion", "meta", 0.91)));
        stubLlmEmitting("ok");

        orchestrator.stream(SCAN_ID, new ChatRequest("comment est exploitée ?", List.of()),
                listener);

        ArgumentCaptor<LlmGateway.LlmRequest> captor =
                ArgumentCaptor.forClass(LlmGateway.LlmRequest.class);
        verify(llmGateway).stream(captor.capture(), any());
        assertTrue(captor.getValue().userPrompt().contains("regreSSHion"),
                "le passage RAG doit être injecté");
    }

    @Test
    @DisplayName("Une erreur du LLM est transmise au listener")
    void llmErrorIsForwarded() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of());
        doAnswer(inv -> {
            ((LlmGateway.TokenListener) inv.getArgument(1)).onError("quota dépassé");
            return null;
        }).when(llmGateway).stream(any(), any());

        orchestrator.stream(SCAN_ID, new ChatRequest("q", List.of()), listener);

        assertEquals("quota dépassé", streamError);
        assertNull(completion, "onComplete ne doit pas être appelé après une erreur");
        assertTrue(tokens.isEmpty());
    }

    @Test
    @DisplayName("La question puis la réponse sont enregistrées pour survivre au rechargement")
    void conversationIsPersisted() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of());
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        stubLlmEmitting("Réponse ", "complète");

        orchestrator.stream(SCAN_ID, new ChatRequest("ma question", List.of()), listener);

        ArgumentCaptor<ChatMessageEntity> captor =
                ArgumentCaptor.forClass(ChatMessageEntity.class);
        verify(analysisRepository, times(2)).saveChatMessage(captor.capture());

        ChatMessageEntity question = captor.getAllValues().get(0);
        assertEquals(SCAN_ID, question.getScanId());
        assertEquals("user", question.getRole());
        assertEquals("ma question", question.getContent());

        ChatMessageEntity reponse = captor.getAllValues().get(1);
        assertEquals(SCAN_ID, reponse.getScanId());
        assertEquals("assistant", reponse.getRole());
        assertEquals("Réponse complète", reponse.getContent());
    }

    @Test
    @DisplayName("history restitue les tours enregistrés dans l'ordre")
    void historyReturnsStoredTurns() {
        when(analysisRepository.findChatMessagesByScanId(SCAN_ID)).thenReturn(List.of(
                new ChatMessageEntity(SCAN_ID, "user", "q1"),
                new ChatMessageEntity(SCAN_ID, "assistant", "r1")));

        List<ChatMessageView> history = orchestrator.history(SCAN_ID);

        assertEquals(2, history.size());
        assertEquals("user", history.get(0).role());
        assertEquals("q1", history.get(0).content());
        assertEquals("assistant", history.get(1).role());
        assertEquals("r1", history.get(1).content());
    }

    @Test
    @DisplayName("Une panne d'enregistrement ne casse pas le flux en cours")
    void persistenceFailureDoesNotBreakStream() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.of(report()));
        when(analysisRepository.findAnalysesByScanId(SCAN_ID)).thenReturn(List.of());
        when(knowledgeIndex.search(anyString(), anyInt())).thenReturn(List.of());
        when(analysisRepository.saveChatMessage(any()))
                .thenThrow(new RuntimeException("disque plein"));
        stubLlmEmitting("ok");

        orchestrator.stream(SCAN_ID, new ChatRequest("q", List.of()), listener);

        assertEquals("done", completion, "le flux doit se terminer normalement");
        assertNull(streamError);
        assertEquals(List.of("ok"), tokens);
    }

    @Test
    @DisplayName("Scan inconnu → aucune question enregistrée")
    void unknownScanPersistsNothing() {
        when(analysisRepository.findReportByScanId(SCAN_ID)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> orchestrator.stream(SCAN_ID, new ChatRequest("q", List.of()), listener));

        verify(analysisRepository, never()).saveChatMessage(any());
    }
}
