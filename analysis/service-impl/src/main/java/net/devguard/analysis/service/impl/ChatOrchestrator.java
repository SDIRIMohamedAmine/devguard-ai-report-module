package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.infra.entity.ChatMessageEntity;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.service.api.dto.ChatMessageView;
import net.devguard.analysis.service.api.dto.ChatRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * Conversation avec l'assistant IA, ancrée dans le rapport d'analyse.
 * Le contexte du rapport + une recherche RAG fondent la réponse ;
 * le LLM est appelé en streaming et les jetons sont poussés au listener.
 *
 * <p>Chaque tour est enregistré dans {@code analysis_chat_message} : la
 * conversation survit au rechargement de la page et au changement de rapport.</p>
 */
@Service
public class ChatOrchestrator implements ChatFacade {

    private static final Logger log = LoggerFactory.getLogger(ChatOrchestrator.class);

    private static final int MAX_HISTORY = 12;
    private static final int MAX_PASSAGES = 4;
    private static final int MAX_CONTEXT_VULNS = 40;

    private final AnalysisRepository analysisRepository;
    private final KnowledgeIndex knowledgeIndex;
    private final LlmGateway llmGateway;
    private final PromptLibrary prompts;

    public ChatOrchestrator(AnalysisRepository analysisRepository,
                            KnowledgeIndex knowledgeIndex,
                            LlmGateway llmGateway,
                            PromptLibrary prompts) {
        this.analysisRepository = analysisRepository;
        this.knowledgeIndex = knowledgeIndex;
        this.llmGateway = llmGateway;
        this.prompts = prompts;
    }

    @Override
    public void stream(String scanId, ChatRequest request, ChatStreamListener listener) {
        if (request == null || request.message() == null || request.message().isBlank()) {
            throw new IllegalArgumentException("Message vide");
        }

        ReportEntity report = analysisRepository.findReportByScanId(scanId)
                .orElseThrow(() -> new IllegalArgumentException("Scan inconnu : " + scanId));
        List<VulnerabilityAnalysis> analyses =
                analysisRepository.findAnalysesByScanId(scanId);

        // La question est enregistrée avant l'appel au LLM : même si le flux
        // échoue, la page restaurée montre ce qui a réellement été demandé.
        persist(scanId, "user", request.message());

        String systemPrompt = buildSystemPrompt(report, analyses);
        String userPrompt = buildUserPrompt(request, scanId);

        log.info("Chat stream pour scan {} ({} vulnérabilités, {} tours)",
                scanId, analyses.size(), request.history().size());

        StringBuilder answer = new StringBuilder();
        llmGateway.stream(new LlmGateway.LlmRequest(systemPrompt, userPrompt, null),
                new LlmGateway.TokenListener() {
                    @Override
                    public void onToken(String token) {
                        if (token != null) {
                            answer.append(token);
                        }
                        listener.onToken(token);
                    }

                    @Override
                    public void onComplete(String model) {
                        log.info("Chat stream terminé pour {} via {}", scanId, model);
                        persist(scanId, "assistant", answer.toString());
                        listener.onComplete();
                    }

                    @Override
                    public void onError(String message) {
                        // Le texte déjà émis est conservé : l'interface l'affiche
                        // aussi, la restauration doit donc le retrouver.
                        persist(scanId, "assistant", answer.toString());
                        listener.onError(message);
                    }
                });
    }

    @Override
    public List<ChatMessageView> history(String scanId) {
        return analysisRepository.findChatMessagesByScanId(scanId).stream()
                .map(m -> new ChatMessageView(m.getRole(), m.getContent(), m.getCreatedAt()))
                .toList();
    }

    /**
     * Enregistre un tour. Une panne de persistance ne doit jamais casser le
     * flux en cours : on logge et on continue.
     */
    private void persist(String scanId, String role, String content) {
        if (content == null || content.isBlank()) {
            return;
        }
        try {
            analysisRepository.saveChatMessage(new ChatMessageEntity(scanId, role, content));
        } catch (RuntimeException e) {
            log.warn("Enregistrement du tour {} impossible pour {} : {}",
                    role, scanId, e.getMessage());
        }
    }

    private String buildSystemPrompt(ReportEntity report, List<VulnerabilityAnalysis> analyses) {
        StringBuilder ctx = new StringBuilder();
        ctx.append("Analyse scan : ").append(report.getScanId()).append('\n');
        if (report.getScanRef() != null) {
            if (report.getScanRef().getImage() != null) {
                ctx.append("Image : ").append(report.getScanRef().getImage()).append('\n');
            }
        }
        ctx.append("Statut : ").append(report.getStatus()).append('\n');
        if (report.getErrorMessage() != null) {
            ctx.append("Erreur : ").append(report.getErrorMessage()).append('\n');
        }
        ctx.append('\n').append("Vulnérabilités (").append(analyses.size()).append(") :\n");
        int shown = 0;
        for (VulnerabilityAnalysis a : analyses) {
            if (shown >= MAX_CONTEXT_VULNS) {
                ctx.append("… (").append(analyses.size() - shown).append(" autres)\n");
                break;
            }
            ctx.append("- ").append(a.getCveId());
            if (a.getSeverity() != null) {
                ctx.append(" [").append(a.getSeverity()).append(']');
            }
            if (a.getPackageName() != null) {
                ctx.append(" ").append(a.getPackageName());
            }
            if (a.getInstalledVersion() != null) {
                ctx.append(" ").append(a.getInstalledVersion());
            }
            if (a.getFixedVersion() != null) {
                ctx.append(" → corrigé en ").append(a.getFixedVersion());
            }
            ctx.append('\n');
            if (a.getScannerDescription() != null) {
                ctx.append("    scanner : ").append(a.getScannerDescription()).append('\n');
            }
            if (a.getExplanation() != null) {
                ctx.append("    explication : ").append(a.getExplanation()).append('\n');
            }
            if (a.getImpact() != null) {
                ctx.append("    impact : ").append(a.getImpact()).append('\n');
            }
            if (a.getRecommendation() != null) {
                ctx.append("    recommandation : ").append(a.getRecommendation()).append('\n');
            }
            shown++;
        }

        String reportContext = ctx.toString();

        return prompts.render("chat-system", Map.of("reportContext", reportContext));
    }

    private String buildUserPrompt(ChatRequest request, String scanId) {
        return prompts.render("chat-user", Map.of(
                "history", buildHistoryBlock(request.history()),
                "passages", buildPassagesBlock(request),
                "scanId", scanId,
                "question", request.message()));
    }

    private String buildHistoryBlock(List<ChatRequest.ChatTurn> history) {
        if (history.isEmpty()) {
            return "";
        }
        StringBuilder sb = new StringBuilder("Historique de la conversation :");
        int start = Math.max(0, history.size() - MAX_HISTORY);
        for (int i = start; i < history.size(); i++) {
            ChatRequest.ChatTurn t = history.get(i);
            String role = "assistant".equalsIgnoreCase(t.role()) ? "Assistant" : "Utilisateur";
            sb.append('\n').append(role).append(" : ").append(t.content());
        }
        return sb.toString();
    }

    private String buildPassagesBlock(ChatRequest request) {
        // Recherche RAG sur la question de l'utilisateur
        try {
            List<KnowledgeIndex.ScoredPassage> passages =
                    knowledgeIndex.search(request.message(), MAX_PASSAGES);
            if (passages.isEmpty()) {
                return "";
            }
            StringBuilder sb = new StringBuilder("Passages pertinents du corpus CVE :");
            for (KnowledgeIndex.ScoredPassage p : passages) {
                sb.append("\n- ").append(p.content());
            }
            return sb.toString();
        } catch (RuntimeException e) {
            log.debug("Recherche RAG indisponible pour le chat : {}", e.getMessage());
            return "";
        }
    }
}
