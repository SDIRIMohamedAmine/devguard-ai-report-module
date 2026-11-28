package net.devguard.analysis.dal.ai;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import net.devguard.analysis.dal.api.KnowledgeIndex;
import org.apache.lucene.document.Document;
import org.apache.lucene.index.DirectoryReader;
import org.apache.lucene.index.Term;
import org.apache.lucene.search.IndexSearcher;
import org.apache.lucene.search.KnnFloatVectorQuery;
import org.apache.lucene.search.ScoreDoc;
import org.apache.lucene.search.TermQuery;
import org.apache.lucene.search.TopDocs;
import org.apache.lucene.store.Directory;
import org.apache.lucene.store.FSDirectory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Adaptateur RAG : magasin vectoriel Lucene (HNSW) sur le corpus CVE
 * ingéré par {@link VectorIndexBuilder}, plus une overlay mémoire pour
 * les documents indexés à la volée (contexte NVD du pipeline RAG).
 * Recherche : CVE exacte (TermQuery) + k-NN sémantique + overlay.
 * Repli gracieux en lexical si l'API d'embedding est indisponible.
 */
@Component
@ConditionalOnProperty(name = "devguard.rag.store", havingValue = "vector")
public class VectorStoreKnowledgeIndex implements KnowledgeIndex {

    private static final Logger log = LoggerFactory.getLogger(VectorStoreKnowledgeIndex.class);
    private static final Pattern CVE_PATTERN =
            Pattern.compile("CVE-\\d{4}-\\d{4,7}", Pattern.CASE_INSENSITIVE);

    private final EmbeddingModel embeddingModel;
    private final Path storeDir;
    private final Map<String, OverlayDoc> overlay = new ConcurrentHashMap<>();

    private volatile Directory directory;
    private volatile DirectoryReader reader;
    private volatile IndexSearcher searcher;

    public VectorStoreKnowledgeIndex(EmbeddingModel embeddingModel,
                                     @Value("${devguard.rag.store.dir:vectorstore}") String storeDir) {
        this.embeddingModel = embeddingModel;
        this.storeDir = Paths.get(storeDir);
    }

    @PostConstruct
    void reportStore() {
        if (Files.isDirectory(storeDir)) {
            log.info("Magasin vectoriel RAG : {}", storeDir.toAbsolutePath());
        } else {
            log.warn("Magasin vectoriel absent ({}) — lancez l'ingestion : --rag.ingest=true",
                    storeDir.toAbsolutePath());
        }
    }

    @PreDestroy
    void closeStore() {
        closeQuietly(reader);
        closeQuietly(directory);
    }

    @Override
    public void index(String documentId, String content, String metadata) {
        overlay.put(documentId, new OverlayDoc(documentId, content, metadata, tryEmbed(content)));
    }

    @Override
    public List<ScoredPassage> search(String query, int maxResults) {
        if (query == null || query.isBlank() || maxResults <= 0) {
            return List.of();
        }
        Map<String, ScoredPassage> merged = new LinkedHashMap<>();
        float[] queryVector = tryEmbed(query);
        IndexSearcher activeSearcher = ensureSearcher();

        if (activeSearcher != null) {
            Matcher matcher = CVE_PATTERN.matcher(query);
            if (matcher.find()) {
                try {
                    TopDocs exact = activeSearcher.search(
                            new TermQuery(new Term("cve", matcher.group().toUpperCase(Locale.ROOT))),
                            maxResults);
                    for (ScoreDoc hit : exact.scoreDocs) {
                        collect(activeSearcher, hit.doc, 1000.0, merged);
                    }
                } catch (IOException e) {
                    log.warn("Recherche CVE exacte impossible : {}", e.getMessage());
                }
            }
            if (queryVector != null) {
                try {
                    int k = Math.max(maxResults * 3, 15);
                    TopDocs nearest = activeSearcher.search(
                            new KnnFloatVectorQuery("vector", queryVector, k), k);
                    for (ScoreDoc hit : nearest.scoreDocs) {
                        collect(activeSearcher, hit.doc, hit.score, merged);
                    }
                } catch (IllegalArgumentException e) {
                    log.warn("Vecteur de requête incompatible avec l'index : {}", e.getMessage());
                } catch (IOException e) {
                    log.warn("Recherche vectorielle impossible : {}", e.getMessage());
                }
            }
        }

        for (OverlayDoc doc : overlay.values()) {
            double score;
            if (queryVector != null && doc.vector() != null) {
                score = cosineMapped(queryVector, doc.vector());
            } else {
                score = lexicalScore(query, doc.content());
            }
            if (score <= 0) {
                continue;
            }
            ScoredPassage passage = new ScoredPassage(doc.documentId(), doc.content(), doc.metadata(), score);
            merged.merge(doc.documentId(), passage,
                    (a, b) -> a.score() >= b.score() ? a : b);
        }

        return merged.values().stream()
                .sorted((a, b) -> Double.compare(b.score(), a.score()))
                .limit(maxResults)
                .toList();
    }

    private IndexSearcher ensureSearcher() {
        if (searcher != null) {
            return searcher;
        }
        synchronized (this) {
            if (searcher != null) {
                return searcher;
            }
            if (!Files.isDirectory(storeDir)) {
                return null;
            }
            try {
                directory = FSDirectory.open(storeDir);
                if (!DirectoryReader.indexExists(directory)) {
                    log.warn("Aucun index dans {} — lancez l'ingestion : --rag.ingest=true",
                            storeDir.toAbsolutePath());
                    closeQuietly(directory);
                    directory = null;
                    return null;
                }
                reader = DirectoryReader.open(directory);
                searcher = new IndexSearcher(reader);
                log.info("Index vectoriel ouvert : {} documents", reader.maxDoc());
                return searcher;
            } catch (IOException e) {
                log.error("Impossible d'ouvrir l'index vectoriel {}", storeDir.toAbsolutePath(), e);
                closeQuietly(directory);
                directory = null;
                return null;
            }
        }
    }

    private void collect(IndexSearcher activeSearcher, int docId, double score,
                         Map<String, ScoredPassage> merged) {
        try {
            Document doc = activeSearcher.storedFields().document(docId);
            String id = doc.get("id");
            String text = doc.get("text");
            String cve = doc.get("cve");
            if (id == null || text == null) {
                return;
            }
            ScoredPassage passage = new ScoredPassage(id, text, cve, score);
            merged.merge(id, passage, (a, b) -> a.score() >= b.score() ? a : b);
        } catch (IOException e) {
            log.warn("Lecture du document {} impossible : {}", docId, e.getMessage());
        }
    }

    private float[] tryEmbed(String text) {
        try {
            float[] vector = embeddingModel.embed(text);
            if (vector == null) {
                return null;
            }
            for (float component : vector) {
                if (component != 0) {
                    return vector;
                }
            }
            return null;
        } catch (Exception e) {
            log.debug("Embedding de requête indisponible (fallback lexical) : {}", e.getMessage());
            return null;
        }
    }

    static double cosineMapped(float[] a, float[] b) {
        if (a.length != b.length) {
            return 0;
        }
        double dot = 0;
        double normA = 0;
        double normB = 0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        if (normA == 0 || normB == 0) {
            return 0;
        }
        return Math.max((1 + dot / (Math.sqrt(normA) * Math.sqrt(normB))) / 2, 0);
    }

    private static double lexicalScore(String query, String content) {
        String lowerQuery = query.toLowerCase(Locale.ROOT);
        String lowerContent = content.toLowerCase(Locale.ROOT);
        if (lowerQuery.isEmpty() || lowerContent.isEmpty()) {
            return 0;
        }
        String[] terms = lowerQuery.split("\\W+");
        long hits = java.util.Arrays.stream(terms)
                .filter(t -> t.length() > 2 && lowerContent.contains(t))
                .count();
        return hits / (double) Math.max(terms.length, 1);
    }

    private static void closeQuietly(AutoCloseable closeable) {
        if (closeable != null) {
            try {
                closeable.close();
            } catch (Exception e) {
                log.debug("Fermeture ignorée : {}", e.getMessage());
            }
        }
    }

    private record OverlayDoc(String documentId, String content, String metadata, float[] vector) {
    }
}
