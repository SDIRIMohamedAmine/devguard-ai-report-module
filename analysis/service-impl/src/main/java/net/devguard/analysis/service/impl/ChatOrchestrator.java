package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.service.api.dto.ChatRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Conversation avec l'assistant IA, ancrée dans le rapport d'analyse.
 * Le contexte du rapport + une recherche RAG fondent la réponse ;
 * le LLM est appelé en streaming et les jetons sont poussés au listener.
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

    public ChatOrchestrator(AnalysisRepository analysisRepository,
                            KnowledgeIndex knowledgeIndex,
                            LlmGateway llmGateway) {
        this.analysisRepository = analysisRepository;
        this.knowledgeIndex = knowledgeIndex;
        this.llmGateway = llmGateway;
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

        String systemPrompt = buildSystemPrompt(report, analyses);
        String userPrompt = buildUserPrompt(request, scanId);

        log.info("Chat stream pour scan {} ({} vulnérabilités, {} tours)",
                scanId, analyses.size(), request.history().size());

        llmGateway.stream(new LlmGateway.LlmRequest(systemPrompt, userPrompt, null),
                new LlmGateway.TokenListener() {
                    @Override
                    public void onToken(String token) {
                        listener.onToken(token);
                    }

                    @Override
                    public void onComplete(String model) {
                        log.info("Chat stream terminé pour {} via {}", scanId, model);
                        listener.onComplete();
                    }

                    @Override
                    public void onError(String message) {
                        listener.onError(message);
                    }
                });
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

        return """
                Tu es DevGuard, assistant de cybersécurité intégré à un rapport d'analyse de vulnérabilités Docker.

                Tu réponds à l'utilisateur en t'appuyant UNIQUEMENT sur le rapport d'analyse ci-dessous et, quand c'est utile, sur les passages pertinents du corpus CVE fournis.

                Règles strictes :
                - Ne détecte et n'invente JAMAIS de vulnérabilité qui n'est pas dans le rapport.
                - Si une information manque, dis-le explicitement plutôt que de la deviner.
                - Cite les identifiants CVE exacts du rapport quand tu t'y réfères.
                - Pour les corrections, donne les versions de correction seulement si elles figurent dans le rapport.
                - Réponds en français, de façon concise et directe, adaptée à un utilisateur technique.
                - Réponds en texte simple (pas de JSON). Le texte sera affiché tel quel dans une bulle de chat.

                CONTEXTE DU RAPPORT
                -------------------
                """ + reportContext;
    }

    private String buildUserPrompt(ChatRequest request, String scanId) {
        StringBuilder sb = new StringBuilder();

        List<ChatRequest.ChatTurn> history = request.history();
        if (!history.isEmpty()) {
            sb.append("Historique de la conversation :\n");
            int start = Math.max(0, history.size() - MAX_HISTORY);
            for (int i = start; i < history.size(); i++) {
                ChatRequest.ChatTurn t = history.get(i);
                String role = "assistant".equalsIgnoreCase(t.role()) ? "Assistant" : "Utilisateur";
                sb.append(role).append(" : ").append(t.content()).append('\n');
            }
            sb.append('\n');
        }

        // Recherche RAG sur la question de l'utilisateur
        try {
            List<KnowledgeIndex.ScoredPassage> passages =
                    knowledgeIndex.search(request.message(), MAX_PASSAGES);
            if (!passages.isEmpty()) {
                sb.append("Passages pertinents du corpus CVE :\n");
                for (KnowledgeIndex.ScoredPassage p : passages) {
                    sb.append("- ").append(p.content()).append('\n');
                }
                sb.append('\n');
            }
        } catch (RuntimeException e) {
            log.debug("Recherche RAG indisponible pour le chat : {}", e.getMessage());
        }

        sb.append("Question de l'utilisateur (scan ").append(scanId).append(") :\n");
        sb.append(request.message());
        return sb.toString();
    }
}
