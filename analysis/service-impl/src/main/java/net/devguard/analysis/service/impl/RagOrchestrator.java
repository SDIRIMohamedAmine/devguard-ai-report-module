package net.devguard.analysis.service.impl;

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
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Orchestration du pipeline RAG : contexte → index → prompt → LLM → validation.
 */
@Service
public class RagOrchestrator {

    private static final Logger log = LoggerFactory.getLogger(RagOrchestrator.class);

    private final CveContextSource contextSource;
    private final CveMetadataCache metadataCache;
    private final KnowledgeIndex knowledgeIndex;
    private final LlmGateway llmGateway;

    public RagOrchestrator(CveContextSource contextSource,
                           CveMetadataCache metadataCache,
                           KnowledgeIndex knowledgeIndex,
                           LlmGateway llmGateway) {
        this.contextSource = contextSource;
        this.metadataCache = metadataCache;
        this.knowledgeIndex = knowledgeIndex;
        this.llmGateway = llmGateway;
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
        return """
                Tu es un assistant de cybersécurité. Tu analyses des vulnérabilités détectées par un scanner.
                Règles strictes :
                - Ne détecte et n'invente JAMAIS de vulnérabilité.
                - Base-toi UNIQUEMENT sur le finding et le contexte fourni.
                - Si une information manque, dis-le explicitement.
                - Formule l'impact prudemment, en t'appuyant sur les sources.
                - Pour les recommandations, indique les versions corrigées quand elles sont fournies.
                - Réponds STRICTEMENT au format JSON avec les clés : explanation, impact, recommendation, contextSufficient (boolean).
                - contextSufficient vaut true si le finding et le contexte fournis suffisent pour rédiger l'analyse ; false uniquement s'il manque une information essentielle.
                """;
    }

    private String buildUserPrompt(FindingRef finding, CveContextSource.CveContext context,
                                   List<KnowledgeIndex.ScoredPassage> passages) {
        StringBuilder sb = new StringBuilder();
        sb.append("Finding du scanner :\n");
        sb.append("- CVE : ").append(finding.getCveId()).append('\n');
        if (finding.getPackageName() != null) {
            sb.append("- Paquet : ").append(finding.getPackageName()).append('\n');
        }
        if (finding.getInstalledVersion() != null) {
            sb.append("- Version installée : ").append(finding.getInstalledVersion()).append('\n');
        }
        if (finding.getFixedVersion() != null) {
            sb.append("- Version corrigée : ").append(finding.getFixedVersion()).append('\n');
        }
        if (finding.getScannerDescription() != null) {
            sb.append("- Description : ").append(finding.getScannerDescription()).append('\n');
        }

        if (context != null) {
            sb.append("\nContexte récupéré :\n");
            if (context.description() != null) {
                sb.append("- NVD : ").append(context.description()).append('\n');
            }
            if (context.cvssScore() != null) {
                sb.append("- CVSS : ").append(context.cvssScore()).append('\n');
            }
        } else {
            sb.append("\nContexte externe indisponible. Fonde-toi uniquement sur le finding.\n");
        }

        if (!passages.isEmpty()) {
            sb.append("\nPassages pertinents (corpus CVE, recherche sémantique) :\n");
            for (KnowledgeIndex.ScoredPassage p : passages) {
                sb.append("- ").append(p.content()).append('\n');
            }
        }

        return sb.toString();
    }

    private AnalysisResult parseAndValidate(String rawContent, FindingRef finding,
                                            CveContextSource.CveContext context,
                                            List<KnowledgeIndex.ScoredPassage> passages) {
        // Parsing JSON simple (à remplacer par Jackson dans l'implémentation finale)
        String explanation = extractJsonField(rawContent, "explanation");
        String impact = extractJsonField(rawContent, "impact");
        String recommendation = extractJsonField(rawContent, "recommendation");
        // Tolère les espaces et la casse : "contextSufficient": true (LLM) vs ":true"
        boolean contextSufficient = java.util.regex.Pattern.compile(
                "\"context_?sufficient\"\\s*:\\s*\"?\\s*true",
                java.util.regex.Pattern.CASE_INSENSITIVE)
                .matcher(rawContent).find();

        if (explanation == null && impact == null && recommendation == null) {
            return AnalysisResult.failure(finding, "Sortie LLM illisible ou incomplète");
        }

        List<SourceCitation> sources = buildCitations(context, passages);

        return AnalysisResult.success(finding, explanation, impact, recommendation,
                sources, contextSufficient, "spring-ai");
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

    private String extractJsonField(String json, String field) {
        if (json == null) return null;
        String key = "\"" + field + "\"";
        int idx = json.indexOf(key);
        if (idx < 0) return null;
        int colon = json.indexOf(':', idx + key.length());
        if (colon < 0) return null;
        int start = json.indexOf('"', colon + 1);
        if (start < 0) return null;
        int end = json.indexOf('"', start + 1);
        if (end < 0) return null;
        return json.substring(start + 1, end);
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
