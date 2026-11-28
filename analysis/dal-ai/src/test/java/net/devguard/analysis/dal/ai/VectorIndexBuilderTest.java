package net.devguard.analysis.dal.ai;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.AbstractEmbeddingModel;
import org.springframework.ai.embedding.Embedding;
import org.springframework.ai.embedding.EmbeddingRequest;
import org.springframework.ai.embedding.EmbeddingResponse;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class VectorIndexBuilderTest {

    private static final String CSV = """
            ID,CVE-ID,CVSS-V4,CVSS-V3,CVSS-V2,SEVERITY,DESCRIPTION,CWE-ID
            1,CVE-2024-3094,None,9.8,None,CRITICAL,"Malicious code in xz backdoored liblzma, allowing unauthorized access via sshd.",CWE-781
            2,CVE-2023-44487,None,7.5,None,HIGH,"HTTP/2 Rapid Reset attack enables denial of service via stream reset flooding.",CWE-400
            """;

    @TempDir
    Path temp;

    @Test
    @DisplayName("dry-run : parse et chunk sans construire l'index")
    void dryRunCountsWithoutIndexing() throws Exception {
        Path csv = temp.resolve("cve.csv");
        Files.writeString(csv, CSV, StandardCharsets.UTF_8);
        Path store = temp.resolve("store-dry");

        VectorIndexBuilder builder = new VectorIndexBuilder(new FakeEmbeddingModel(), 10, 1800, 0);
        VectorIndexBuilder.IngestStats stats = builder.build(csv, store, 0, true);

        assertTrue(stats.dryRun());
        assertEquals(2, stats.rows());
        assertEquals(2, stats.chunks());
        assertFalse(Files.exists(store), "aucun index en dry-run");
    }

    @Test
    @DisplayName("ingestion : le CSV devient un index vectoriel searchable")
    void buildThenSearch() throws Exception {
        Path csv = temp.resolve("cve.csv");
        Files.writeString(csv, CSV, StandardCharsets.UTF_8);
        Path store = temp.resolve("store");

        VectorIndexBuilder builder = new VectorIndexBuilder(new FakeEmbeddingModel(), 10, 1800, 0);
        VectorIndexBuilder.IngestStats stats = builder.build(csv, store, 0, false);

        assertEquals(2, stats.rows());
        assertEquals(2, stats.chunks());
        assertEquals(1, stats.batches());

        VectorStoreKnowledgeIndex index =
                new VectorStoreKnowledgeIndex(new FakeEmbeddingModel(), store.toString());

        List<KnowledgeIndexPassage> exact = index.search("CVE-2023-44487 HTTP/2 Rapid Reset", 5)
                .stream().map(p -> new KnowledgeIndexPassage(p.documentId(), p.content())).toList();
        assertFalse(exact.isEmpty(), "la recherche doit retourner des passages");
        assertEquals("CVE-2023-44487", exact.get(0).documentId(),
                "la CVE exacte doit être en tête (score boosté)");

        List<KnowledgeIndexPassage> semantic = index.search("backdoor sshd exploit", 5)
                .stream().map(p -> new KnowledgeIndexPassage(p.documentId(), p.content())).toList();
        assertFalse(semantic.isEmpty());
        assertEquals("CVE-2024-3094", semantic.get(0).documentId(),
                "la recherche sémantique doit trouver le chunk xz/backdoor");
    }

    @Test
    @DisplayName("overlay mémoire : les documents indexés à la volée sont trouvés")
    void overlayDocumentsAreSearchable() throws Exception {
        Path csv = temp.resolve("cve.csv");
        Files.writeString(csv, CSV, StandardCharsets.UTF_8);
        Path store = temp.resolve("store-overlay");
        new VectorIndexBuilder(new FakeEmbeddingModel(), 10, 1800, 0)
                .build(csv, store, 0, false);

        VectorStoreKnowledgeIndex index =
                new VectorStoreKnowledgeIndex(new FakeEmbeddingModel(), store.toString());
        index.index("CVE-2024-9999", "nginx buffer overflow in overlay test", "CVE-2024-9999");

        var results = index.search("nginx overflow overlay", 5);
        assertTrue(results.stream().anyMatch(p -> p.documentId().equals("CVE-2024-9999")),
                "le document d'overlay doit apparaître dans les résultats");
    }

    @Test
    @DisplayName("sans index sur disque : la recherche reste fonctionnelle (overlay seul)")
    void searchWithoutStoreDirDoesNotFail() {
        VectorStoreKnowledgeIndex index = new VectorStoreKnowledgeIndex(
                new FakeEmbeddingModel(), temp.resolve("missing").toString());
        index.index("CVE-2024-1111", "openssl buffer overflow", "CVE-2024-1111");

        var results = index.search("openssl buffer", 5);
        assertFalse(results.isEmpty());
    }

    private record KnowledgeIndexPassage(String documentId, String content) {
    }

    /**
     * Embedder factice déterministe : comptage de termes sur un vocabulaire
     * fixe — suffisant pour tester le chunking, l'indexation et le k-NN
     * sans appel réseau.
     */
    static final class FakeEmbeddingModel extends AbstractEmbeddingModel {

        private static final String[] VOCAB = {
                "nginx", "overflow", "backdoor", "openssl", "buffer", "ssh", "denial", "service"
        };

        @Override
        public float[] embed(Document document) {
            return vector(document.getContent());
        }

        @Override
        public EmbeddingResponse call(EmbeddingRequest request) {
            List<Embedding> embeddings = new ArrayList<>();
            int index = 0;
            for (String text : request.getInstructions()) {
                embeddings.add(new Embedding(vector(text), index++));
            }
            return new EmbeddingResponse(embeddings);
        }

        static float[] vector(String text) {
            String lower = text == null ? "" : text.toLowerCase(Locale.ROOT);
            float[] vector = new float[VOCAB.length];
            for (int i = 0; i < VOCAB.length; i++) {
                int from = 0;
                while ((from = lower.indexOf(VOCAB[i], from)) >= 0) {
                    vector[i]++;
                    from += VOCAB[i].length();
                }
            }
            boolean allZero = true;
            for (float v : vector) {
                if (v != 0) {
                    allZero = false;
                    break;
                }
            }
            if (allZero) {
                vector[0] = 0.1f;
            }
            return vector;
        }
    }
}
