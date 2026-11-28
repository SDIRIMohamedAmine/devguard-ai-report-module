package net.devguard.analysis.dal.ai;

import net.devguard.analysis.dal.api.KnowledgeIndex;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Index sémantique en mémoire (point de départ).
 * Repli lexical quand devguard.rag.store=vector n'est pas actif
 * ou que le magasin vectoriel n'est pas encore ingéré.
 */
@Component
@ConditionalOnProperty(name = "devguard.rag.store", havingValue = "memory", matchIfMissing = true)
public class InMemoryKnowledgeIndex implements KnowledgeIndex {

    private final Map<String, IndexedDocument> store = new ConcurrentHashMap<>();

    @Override
    public void index(String documentId, String content, String metadata) {
        store.put(documentId, new IndexedDocument(documentId, content, metadata));
    }

    @Override
    public List<ScoredPassage> search(String query, int maxResults) {
        // Recherche par pertinence lexicale simple en attendant le magasin vectoriel.
        // Le port est en place : brancher Spring AI Embeddings + VectorStore ici.
        String lowerQuery = query.toLowerCase();
        return store.values().stream()
                .map(doc -> new ScoredPassage(
                        doc.documentId(),
                        doc.content(),
                        doc.metadata(),
                        lexicalScore(lowerQuery, doc.content().toLowerCase())
                ))
                .filter(p -> p.score() > 0)
                .sorted((a, b) -> Double.compare(b.score(), a.score()))
                .limit(maxResults)
                .toList();
    }

    private double lexicalScore(String query, String content) {
        if (query.isEmpty() || content.isEmpty()) {
            return 0;
        }
        String[] terms = query.split("\\W+");
        long hits = java.util.Arrays.stream(terms)
                .filter(t -> t.length() > 2 && content.contains(t))
                .count();
        return hits / (double) Math.max(terms.length, 1);
    }

    private record IndexedDocument(String documentId, String content, String metadata) {
    }
}
