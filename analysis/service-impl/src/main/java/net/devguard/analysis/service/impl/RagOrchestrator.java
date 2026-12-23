package net.devguard.analysis.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import net.devguard.analysis.dal.api.CveContextSource;
import net.devguard.analysis.dal.api.CveMetadataCache;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import net.devguard.analysis.dal.api.LlmGateway;
import net.devguard.analysis.dal.api.ReportRenderer;
import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.infra.entity.FindingRef;
import net.devguard.analysis.infra.entity.ScanRef;
import net.devguard.analysis.infra.entity.SourceCitation;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * Orchestration du pipeline RAG : contexte → index → prompt → LLM → validation.
 */
@Service
public class RagOrchestrator {

    private static final Logger log = LoggerFactory.getLogger(RagOrchestrator.class);

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final CveContextSource contextSource;
    private final CveMetadataCache metadataCache;
    private final KnowledgeIndex knowledgeIndex;
    private final LlmGateway llmGateway;
    private final PromptLibrary prompts;

    public RagOrchestrator(CveContextSource contextSource,
                           CveMetadataCache metadataCache,
                           KnowledgeIndex knowledgeIndex,
                           LlmGateway llmGateway,
                           PromptLibrary prompts) {
        this.contextSource = contextSource;
        this.metadataCache = metadataCache;
        this.knowledgeIndex = knowledgeIndex;
        this.llmGateway = llmGateway;
        this.prompts = prompts;
    }

    /**
     * Analyse une vulnérabilité : récupère le contexte, l'indexe, construit le prompt,
     * appelle le LLM et valide la sortie.
     */
    public AnalysisResult analyzeFinding(String scanId, FindingRef finding) {
        // 1. Contexte CVE (cache-aside)
        CveContextSource.CveContext context = resolveContext(finding.getCveId());

        // 2. Indexer le contexte pour la recherche sémantique
        String contextText = buildContextText(finding, context);
        if (contextText != null && !contextText.isBlank()) {
            knowledgeIndex.index(finding.getCveId(), contextText, finding.getCveId());
        }

        // 3. Rechercher les passages pertinents (magasin vectoriel RAG)
        List<KnowledgeIndex.ScoredPassage> passages =
                knowledgeIndex.search(buildSearchQuery(finding), 5);

        // 4. Construire le prompt
        String systemPrompt = buildSystemPrompt();
        String userPrompt = buildUserPrompt(finding, context, passages);

        // 5. Appel LLM
        LlmGateway.LlmResponse response = llmGateway.generate(
                new LlmGateway.LlmRequest(systemPrompt, userPrompt, contextText));

        if (!response.success()) {
            log.warn("Échec génération LLM pour {} / scan {}: {}",
                    finding.getCveId(), scanId, response.errorMessage());
            return AnalysisResult.failure(finding, response.errorMessage());
        }

        // 6. Valider et parser la sortie
        return parseAndValidate(response.content(), finding, context, passages);
    }

    private CveContextSource.CveContext resolveContext(String cveId) {
        // Cache-aside : cache d'abord
        Optional<CveMetadataCache.CachedCveMetadata> cached = metadataCache.get(cveId);
        if (cached.isPresent()) {
            CveMetadataCache.CachedCveMetadata m = cached.get();
            return new CveContextSource.CveContext(cveId, m.description(), m.cvssScore(),
                    null, List.of(), null, null);
        }

        // Sinon : source externe
        Optional<CveContextSource.CveContext> fresh = contextSource.fetchContext(cveId);
        if (fresh.isPresent()) {
            CveContextSource.CveContext c = fresh.get();
            metadataCache.put(cveId, CaffeineAdapterMarker.of(cveId, c.description(), c.cvssScore()));
            return c;
        }

        return null;
    }

    private String buildContextText(FindingRef finding, CveContextSource.CveContext context) {
        StringBuilder sb = new StringBuilder();
        sb.append("CVE: ").append(finding.getCveId()).append('\n');
        if (finding.getPackageName() != null) {
            sb.append("Paquet: ").append(finding.getPackageName()).append('\n');
        }
        if (finding.getInstalledVersion() != null) {
            sb.append("Version installée: ").append(finding.getInstalledVersion()).append('\n');
        }
        if (finding.getFixedVersion() != null) {
            sb.append("Version corrigée: ").append(finding.getFixedVersion()).append('\n');
        }
        if (finding.getScannerDescription() != null) {
            sb.append("Description du scanner: ").append(finding.getScannerDescription()).append('\n');
        }
        if (context != null) {
            if (context.description() != null) {
                sb.append("Description NVD: ").append(context.description()).append('\n');
            }
            if (context.cvssScore() != null) {
                sb.append("Score CVSS: ").append(context.cvssScore()).append('\n');
            }
            if (!context.references().isEmpty()) {
                sb.append("Références: ").append(String.join(", ", context.references())).append('\n');
            }
        }
        return sb.toString();
    }

    private String buildSystemPrompt() {
        return prompts.render("analysis-system", Map.of());
    }

    private String buildUserPrompt(FindingRef finding, CveContextSource.CveContext context,
                                   List<KnowledgeIndex.ScoredPassage> passages) {
        return prompts.render("analysis-user", Map.of(
                "finding", buildFindingBlock(finding),
                "context", buildContextBlock(context),
                "passages", buildPassagesBlock(passages)));
    }

    private String buildFindingBlock(FindingRef finding) {
        StringBuilder sb = new StringBuilder();
        sb.append("- CVE : ").append(finding.getCveId());
        if (finding.getPackageName() != null) {
            sb.append("\n- Paquet : ").append(finding.getPackageName());
        }
        if (finding.getInstalledVersion() != null) {
            sb.append("\n- Version installée : ").append(finding.getInstalledVersion());
        }
        if (finding.getFixedVersion() != null) {
            sb.append("\n- Version corrigée : ").append(finding.getFixedVersion());
        }
        if (finding.getScannerDescription() != null) {
            sb.append("\n- Description : ").append(finding.getScannerDescription());
        }
        return sb.toString();
    }

    private String buildContextBlock(CveContextSource.CveContext context) {
        if (context == null) {
            return "Contexte externe indisponible. Fonde-toi uniquement sur le finding.";
        }
        StringBuilder sb = new StringBuilder("Contexte récupéré :");
        if (context.description() != null) {
            sb.append("\n- NVD : ").append(context.description());
        }
        if (context.cvssScore() != null) {
            sb.append("\n- CVSS : ").append(context.cvssScore());
        }
        return sb.toString();
    }

    private String buildPassagesBlock(List<KnowledgeIndex.ScoredPassage> passages) {
        if (passages.isEmpty()) {
            return "";
        }
        StringBuilder sb = new StringBuilder("Passages pertinents (corpus CVE, recherche sémantique) :");
        for (KnowledgeIndex.ScoredPassage p : passages) {
            sb.append("\n- ").append(p.content());
        }
        return sb.toString();
    }

    private AnalysisResult parseAndValidate(String rawContent, FindingRef finding,
                                            CveContextSource.CveContext context,
                                            List<KnowledgeIndex.ScoredPassage> passages) {
        JsonNode root = parseJson(rawContent);
        if (root == null) {
            return AnalysisResult.failure(finding, "Sortie LLM illisible ou incomplète");
        }

        String explanation = textOrNull(root, "explanation");
        String impact = textOrNull(root, "impact");
        String recommendation = textOrNull(root, "recommendation");
        boolean contextSufficient = isContextSufficient(root);

        if (explanation == null && impact == null && recommendation == null) {
            return AnalysisResult.failure(finding, "Sortie LLM illisible ou incomplète");
        }

        List<SourceCitation> sources = buildCitations(context, passages);

        return AnalysisResult.success(finding, explanation, impact, recommendation,
                sources, contextSufficient, "spring-ai");
    }

    /**
     * Lit la sortie du LLM comme du JSON. Certains modeles entourent la
     * reponse de guillemets markdown (```json ... ```), ou prefixent l'objet
     * d'un phrase d'introduction : on decoupe ce qui entoure l'objet avant
     * de parser, puis on abandonne si ce qui reste n'est pas un objet.
     */
    private JsonNode parseJson(String rawContent) {
        if (rawContent == null || rawContent.isBlank()) {
            return null;
        }
        try {
            JsonNode node = MAPPER.readTree(extractJsonObject(rawContent));
            return node != null && node.isObject() ? node : null;
        } catch (JsonProcessingException e) {
            log.debug("Sortie LLM non JSON : {}", e.getOriginalMessage());
            return null;
        }
    }

    private static String extractJsonObject(String raw) {
        String s = raw.trim();
        if (s.startsWith("```")) {
            int firstNl = s.indexOf('\n');
            int lastFence = s.lastIndexOf("```");
            if (firstNl > 0 && lastFence > firstNl) {
                s = s.substring(firstNl + 1, lastFence).trim();
            }
        }
        if (!s.startsWith("{")) {
            int open = s.indexOf('{');
            int close = s.lastIndexOf('}');
            if (open >= 0 && close > open) {
                s = s.substring(open, close + 1);
            }
        }
        return s;
    }

    private static String textOrNull(JsonNode root, String field) {
        JsonNode v = root.get(field);
        return v == null || v.isNull() ? null : v.asText();
    }

    /** Tolere {@code contextSufficient}, {@code context_sufficient} et la casse. */
    private static boolean isContextSufficient(JsonNode root) {
        Iterator<Map.Entry<String, JsonNode>> fields = root.fields();
        while (fields.hasNext()) {
            Map.Entry<String, JsonNode> e = fields.next();
            String key = e.getKey().replace("_", "").toLowerCase(Locale.ROOT);
            if (key.equals("contextsufficient")) {
                return asBoolean(e.getValue());
            }
        }
        return false;
    }

    private static boolean asBoolean(JsonNode node) {
        if (node == null || node.isNull()) {
            return false;
        }
        if (node.isBoolean()) {
            return node.asBoolean();
        }
        if (node.isTextual()) {
            String t = node.asText().trim();
            if ("true".equalsIgnoreCase(t)) {
                return true;
            }
            if ("false".equalsIgnoreCase(t)) {
                return false;
            }
        }
        return node.isNumber() && node.asDouble() != 0;
    }

    private List<SourceCitation> buildCitations(CveContextSource.CveContext context,
                                                 List<KnowledgeIndex.ScoredPassage> passages) {
        LinkedHashMap<String, SourceCitation> byIdentifier = new LinkedHashMap<>();
        if (context != null) {
            byIdentifier.put(context.cveId(), new SourceCitation(context.cveId(),
                    "https://nvd.nist.gov/vuln/detail/" + context.cveId(), "NVD"));
            for (String ref : context.references()) {
                byIdentifier.putIfAbsent(ref, new SourceCitation(ref, ref, "Référence externe"));
            }
        }
        for (KnowledgeIndex.ScoredPassage p : passages) {
            String id = p.documentId();
            if (id == null || id.isBlank() || byIdentifier.containsKey(id)) {
                continue;
            }
            String cve = id.split("#")[0];
            if (cve.matches("CVE-\\d{4}-\\d{4,7}")) {
                byIdentifier.putIfAbsent(cve, new SourceCitation(cve,
                        "https://nvd.nist.gov/vuln/detail/" + cve, "Corpus CVE (RAG)"));
            } else {
                byIdentifier.putIfAbsent(id, new SourceCitation(id, null, "Corpus CVE (RAG)"));
            }
        }
        return new ArrayList<>(byIdentifier.values());
    }

    private String buildSearchQuery(FindingRef finding) {
        StringBuilder sb = new StringBuilder(finding.getCveId());
        if (finding.getPackageName() != null) {
            sb.append(' ').append(finding.getPackageName());
        }
        if (finding.getSeverity() != null) {
            sb.append(' ').append(finding.getSeverity());
        }
        if (finding.getScannerDescription() != null) {
            String description = finding.getScannerDescription();
            sb.append(' ').append(description.length() > 240
                    ? description.substring(0, 240) : description);
        }
        return sb.toString();
    }

    /** Résultat d'analyse pour une vulnérabilité. */
    public record AnalysisResult(
            FindingRef finding,
            boolean success,
            String explanation,
            String impact,
            String recommendation,
            List<SourceCitation> sources,
            boolean contextSufficient,
            String modelUsed,
            String errorMessage
    ) {
        public static AnalysisResult success(FindingRef finding, String explanation,
                                              String impact, String recommendation,
                                              List<SourceCitation> sources,
                                              boolean contextSufficient, String modelUsed) {
            return new AnalysisResult(finding, true, explanation, impact, recommendation,
                    sources, contextSufficient, modelUsed, null);
        }

        public static AnalysisResult failure(FindingRef finding, String errorMessage) {
            return new AnalysisResult(finding, false, null, null, null,
                    List.of(), false, null, errorMessage);
        }
    }

    /** Marqueur interne pour éviter une dépendance directe sur dal-cache depuis service-impl. */
    private static final class CaffeineAdapterMarker {
        static CveMetadataCache.CachedCveMetadata of(String cveId, String description, String cvssScore) {
            return new CveMetadataCache.CachedCveMetadata(cveId, description, cvssScore,
                    java.time.Instant.now().toString());
        }
    }
}
