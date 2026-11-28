package net.devguard.analysis.dal.ai;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.lucene.analysis.core.KeywordAnalyzer;
import org.apache.lucene.document.Document;
import org.apache.lucene.document.Field;
import org.apache.lucene.document.KnnFloatVectorField;
import org.apache.lucene.document.StoredField;
import org.apache.lucene.document.StringField;
import org.apache.lucene.index.DirectoryReader;
import org.apache.lucene.index.IndexWriter;
import org.apache.lucene.index.IndexWriterConfig;
import org.apache.lucene.index.VectorSimilarityFunction;
import org.apache.lucene.store.Directory;
import org.apache.lucene.store.FSDirectory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/**
 * Ingestion du dataset CVE : CSV → chunking → embeddings (batch)
 * → index vectoriel Lucene HNSW persistant (le « magasin vectoriel »).
 * Lancé une fois via l'application avec --rag.ingest=true.
 */
@Component
public class VectorIndexBuilder {

    private static final Logger log = LoggerFactory.getLogger(VectorIndexBuilder.class);

    private final EmbeddingModel embeddingModel;
    private final int batchSize;
    private final int maxChars;
    private final long sleepMs;

    public VectorIndexBuilder(EmbeddingModel embeddingModel,
                              @Value("${devguard.rag.ingest.batch-size:64}") int batchSize,
                              @Value("${devguard.rag.ingest.max-chars:1800}") int maxChars,
                              @Value("${devguard.rag.ingest.sleep-ms:0}") long sleepMs) {
        this.embeddingModel = embeddingModel;
        this.batchSize = Math.max(1, batchSize);
        this.maxChars = Math.max(200, maxChars);
        this.sleepMs = Math.max(0, sleepMs);
    }

    public IngestStats build(Path csv, Path storeDir, int limit, boolean dryRun) throws Exception {
        long start = System.currentTimeMillis();
        if (!Files.isRegularFile(csv)) {
            throw new IllegalArgumentException("Dataset introuvable : " + csv.toAbsolutePath()
                    + " — téléchargez CVE_CWE_2025.csv (voir COMMANDES.md)");
        }

        if (dryRun) {
            long rows = 0;
            int chunks = 0;
            try (Reader reader = Files.newBufferedReader(csv, StandardCharsets.UTF_8);
                 CSVParser parser = csvFormat().parse(reader)) {
                requireCveColumn(parser);
                for (CSVRecord record : parser) {
                    if (limit > 0 && rows >= limit) {
                        break;
                    }
                    rows++;
                    chunks += toChunks(record).size();
                }
            }
            return new IngestStats(rows, chunks, 0, System.currentTimeMillis() - start, true);
        }

        Files.createDirectories(storeDir);
        long rows = 0;
        int chunks = 0;
        int batches = 0;

        try (Directory directory = FSDirectory.open(storeDir)) {
            IndexWriterConfig config = new IndexWriterConfig(new KeywordAnalyzer());
            try (IndexWriter writer = new IndexWriter(directory, config)) {
                writer.deleteAll();
                try (Reader reader = Files.newBufferedReader(csv, StandardCharsets.UTF_8);
                     CSVParser parser = csvFormat().parse(reader)) {
                    requireCveColumn(parser);
                    List<CveChunker.Chunk> buffer = new ArrayList<>(batchSize);
                    for (CSVRecord record : parser) {
                        if (limit > 0 && rows >= limit) {
                            break;
                        }
                        rows++;
                        buffer.addAll(toChunks(record));
                        if (buffer.size() >= batchSize) {
                            chunks += flush(writer, buffer);
                            batches++;
                            buffer.clear();
                        }
                        if (rows % 5000 == 0) {
                            log.info("Ingestion : {} lignes lues, {} chunks indexés", rows, chunks);
                        }
                    }
                    if (!buffer.isEmpty()) {
                        chunks += flush(writer, buffer);
                        batches++;
                    }
                }
                writer.commit();
            }
        }

        IngestStats stats = new IngestStats(rows, chunks, batches,
                System.currentTimeMillis() - start, false);
        log.info("Ingestion terminée : {} (index dans {})", stats, storeDir.toAbsolutePath());
        return stats;
    }

    private int flush(IndexWriter writer, List<CveChunker.Chunk> batch) throws IOException {
        List<String> texts = batch.stream().map(CveChunker.Chunk::text).toList();
        List<float[]> vectors = embed(texts);
        if (sleepMs > 0) {
            pause(sleepMs);
        }
        for (int i = 0; i < batch.size(); i++) {
            CveChunker.Chunk chunk = batch.get(i);
            Document doc = new Document();
            doc.add(new StringField("id", chunk.documentId(), Field.Store.YES));
            doc.add(new StringField("cve", chunk.cveId(), Field.Store.YES));
            doc.add(new StoredField("text", chunk.text()));
            doc.add(new KnnFloatVectorField("vector", vectors.get(i),
                    VectorSimilarityFunction.COSINE));
            writer.addDocument(doc);
        }
        return batch.size();
    }

    private List<float[]> embed(List<String> texts) {
        Exception last = null;
        for (int attempt = 1; attempt <= 3; attempt++) {
            try {
                List<float[]> vectors = embeddingModel.embed(texts);
                if (vectors == null || vectors.size() != texts.size()) {
                    throw new IllegalStateException("Nombre de vecteurs incohérent");
                }
                return vectors;
            } catch (Exception e) {
                last = e;
                boolean rateLimited = isRateLimited(e);
                log.warn("Échec d'embedding (tentative {}/3) : {}", attempt, e.getMessage());
                if (attempt < 3) {
                    // Rate limit : la fenêtre glissante du fournisseur dure 60 s —
                    // attendre la fenêtre suivante au lieu de réessayer dans la même.
                    long waitMs = rateLimited ? 65_000L : 1000L * attempt;
                    if (rateLimited) {
                        log.warn("Rate limit du fournisseur d'embeddings — pause de {} s "
                                + "avant nouvelle tentative", waitMs / 1000);
                    }
                    pause(waitMs);
                }
            }
        }
        throw new IllegalStateException(
                "Embedding impossible — vérifiez devguard.rag.embed.api-key et base-url", last);
    }

    private static boolean isRateLimited(Exception e) {
        String msg = String.valueOf(e.getMessage()).toLowerCase();
        return msg.contains("429") || msg.contains("rate limit")
                || msg.contains("rate_token_limit");
    }

    private static void pause(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(ie);
        }
    }

    private List<CveChunker.Chunk> toChunks(CSVRecord record) {
        String cveId = get(record, "CVE-ID");
        if (cveId == null || cveId.isBlank()) {
            return List.of();
        }
        String severity = value(get(record, "SEVERITY"));
        String cvss = pickCvss(get(record, "CVSS-V4"), get(record, "CVSS-V3"), get(record, "CVSS-V2"));
        String cwe = value(get(record, "CWE-ID"));
        String description = get(record, "DESCRIPTION") == null ? "" : get(record, "DESCRIPTION");
        return CveChunker.chunk(cveId.trim(), severity, cvss, cwe, description, maxChars);
    }

    private static String get(CSVRecord record, String column) {
        try {
            return record.get(column);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static String value(String raw) {
        return raw == null || raw.isBlank() || "None".equalsIgnoreCase(raw) ? "n/a" : raw.trim();
    }

    private static String pickCvss(String... scores) {
        for (String score : scores) {
            if (score != null && !score.isBlank() && !"None".equalsIgnoreCase(score)) {
                return score.trim();
            }
        }
        return "n/a";
    }

    private static CSVFormat csvFormat() {
        return CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .build();
    }

    private static void requireCveColumn(CSVParser parser) {
        if (!parser.getHeaderNames().contains("CVE-ID")) {
            throw new IllegalArgumentException(
                    "Colonnes attendues absentes (CVE-ID requis), trouvées : " + parser.getHeaderNames());
        }
    }

    public record IngestStats(long rows, int chunks, int batches, long elapsedMs, boolean dryRun) {
        @Override
        public String toString() {
            return (dryRun ? "[dry-run] " : "")
                    + rows + " lignes CSV → " + chunks + " chunks, "
                    + batches + " lots embarqués, " + elapsedMs + " ms";
        }
    }
}
