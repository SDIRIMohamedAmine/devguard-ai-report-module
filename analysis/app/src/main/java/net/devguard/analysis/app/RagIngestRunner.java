package net.devguard.analysis.app;

import net.devguard.analysis.dal.ai.VectorIndexBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.stereotype.Component;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Ingestion du dataset CVE (one-shot) : --rag.ingest=true
 * Parse le CSV, chunk, embed et construit l'index vectoriel Lucene,
 * puis arrête l'application. Voir COMMANDES.md.
 */
@Component
@ConditionalOnProperty(name = "rag.ingest", havingValue = "true")
public class RagIngestRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(RagIngestRunner.class);

    private static final String[] CSV_CANDIDATES = {
            "dataset/CVE_CWE_2025.csv",
            "../dataset/CVE_CWE_2025.csv",
            "../../dataset/CVE_CWE_2025.csv",
            "../../../dataset/CVE_CWE_2025.csv"
    };

    private final VectorIndexBuilder builder;
    private final ConfigurableApplicationContext ctx;

    @Value("${rag.ingest.limit:0}")
    private int limit;

    @Value("${rag.ingest.dry-run:false}")
    private boolean dryRun;

    @Value("${devguard.rag.ingest.csv:}")
    private String csvOverride;

    @Value("${devguard.rag.store.dir:vectorstore}")
    private String storeDir;

    public RagIngestRunner(VectorIndexBuilder builder, ConfigurableApplicationContext ctx) {
        this.builder = builder;
        this.ctx = ctx;
    }

    @Override
    public void run(ApplicationArguments args) {
        int exitCode = 0;
        try {
            Path csv = resolveCsv();
            Path store = Paths.get(storeDir);
            log.info("Ingestion RAG — dataset={}, index={}, limit={}, dryRun={}",
                    csv.toAbsolutePath(), store.toAbsolutePath(), limit, dryRun);
            VectorIndexBuilder.IngestStats stats = builder.build(csv, store, limit, dryRun);
            log.info("Ingestion RAG terminée : {}", stats);
            if (!dryRun) {
                log.info("Redémarrez l'application pour charger le nouveau magasin vectoriel.");
            }
        } catch (Exception e) {
            log.error("Ingestion RAG impossible", e);
            exitCode = 1;
        }
        int code = exitCode;
        System.exit(SpringApplication.exit(ctx, () -> code));
    }

    private Path resolveCsv() {
        if (csvOverride != null && !csvOverride.isBlank()) {
            return Paths.get(csvOverride);
        }
        for (String candidate : CSV_CANDIDATES) {
            Path path = Paths.get(candidate);
            if (Files.isRegularFile(path)) {
                return path;
            }
        }
        throw new IllegalStateException("CVE_CWE_2025.csv introuvable — placez-le dans dataset/ "
                + "ou précisez devguard.rag.ingest.csv (téléchargement : voir COMMANDES.md)");
    }
}
