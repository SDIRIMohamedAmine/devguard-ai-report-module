package net.devguard.analysis.dal.api;

import java.util.List;

/**
 * Port d'indexation et de recherche sémantique (RAG).
 * Adaptateur : dal-ai (Spring AI + magasin vectoriel).
 */
public interface KnowledgeIndex {

    void index(String documentId, String content, String metadata);

    List<ScoredPassage> search(String query, int maxResults);

    record ScoredPassage(
            String documentId,
            String content,
            String metadata,
            double score
    ) {
    }
}
