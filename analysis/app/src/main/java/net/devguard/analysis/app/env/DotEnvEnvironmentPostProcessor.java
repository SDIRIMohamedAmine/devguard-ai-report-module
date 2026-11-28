package net.devguard.analysis.app.env;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

/**
 * Charge le fichier .env (clé API) quel que soit le working directory :
 * remonte l'arborescence et inspecte les emplacements connus du projet.
 */
public class DotEnvEnvironmentPostProcessor implements EnvironmentPostProcessor {

    private static final Logger log = LoggerFactory.getLogger(DotEnvEnvironmentPostProcessor.class);
    private static final String NAME = "dotEnv";
    private static final int MAX_UP = 5;

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment,
                                       SpringApplication application) {
        String existing = environment.getProperty("GROQ_API_KEY");
        log.info("[dotenv] GROQ_API_KEY existant = {} | user.dir = {}",
                existing == null ? "(absent)" : existing.substring(0, Math.min(10, existing.length())) + "…",
                System.getProperty("user.dir"));

        if (existing != null && !isPlaceholder(existing)) {
            log.info("[dotenv] clé déjà présente, ignore .env");
            return;
        }

        for (Path candidate : candidates()) {
            boolean exists = Files.isRegularFile(candidate);
            log.info("[dotenv] candidat {} → {}", candidate, exists ? "TROUVÉ" : "absent");
            if (!exists) {
                continue;
            }
            Map<String, Object> props = parse(candidate);
            if (props.isEmpty()) {
                log.warn("[dotenv] fichier vide/illisible : {}", candidate);
                continue;
            }
            log.info("[dotenv] chargé {} ({} props) : {}",
                    candidate, props.size(), props.keySet());
            environment.getPropertySources()
                    .addFirst(new MapPropertySource(NAME, props));
            return;
        }
        log.warn("[dotenv] aucun .env trouvé");
    }

    private static boolean isPlaceholder(String value) {
        return value == null
                || value.isBlank()
                || value.startsWith("placeholder");
    }

    /**
     * Ordre : d'abord les emplacements relatifs au cwd (project root, analysis, app),
     * puis remonte l'arborescence jusqu'à 5 niveaux en cherchant un .env.
     */
    private static Path[] candidates() {
        String userDir = System.getProperty("user.dir", ".");
        Path base = Paths.get(userDir).toAbsolutePath().normalize();

        java.util.LinkedHashSet<Path> found = new java.util.LinkedHashSet<>();

        // relatifs au cwd
        addIfExists(found, base.resolve(".env"));
        addIfExists(found, base.resolve("..").resolve(".env"));
        addIfExists(found, base.resolve("app").resolve(".env"));
        addIfExists(found, base.resolve("analysis").resolve(".env"));
        addIfExists(found, base.resolve("analysis").resolve("app").resolve(".env"));

        // remonte l'arborescence
        Path dir = base;
        for (int i = 0; i < MAX_UP && dir != null; i++) {
            addIfExists(found, dir.resolve(".env"));
            dir = dir.getParent();
        }

        return found.toArray(new Path[0]);
    }

    private static void addIfExists(java.util.Set<Path> set, Path p) {
        set.add(p.toAbsolutePath().normalize());
    }

    private static Map<String, Object> parse(Path file) {
        Map<String, Object> props = new HashMap<>();
        try {
            for (String line : Files.readAllLines(file, StandardCharsets.UTF_8)) {
                String trimmed = line.trim();
                if (trimmed.isEmpty() || trimmed.startsWith("#")) {
                    continue;
                }
                int eq = trimmed.indexOf('=');
                if (eq <= 0) {
                    continue;
                }
                String key = trimmed.substring(0, eq).trim();
                String value = trimmed.substring(eq + 1).trim();
                if (value.length() >= 2
                        && ((value.startsWith("\"") && value.endsWith("\""))
                        || (value.startsWith("'") && value.endsWith("'")))) {
                    value = value.substring(1, value.length() - 1);
                }
                props.put(key, value);
            }
        } catch (IOException e) {
            // ignore : fichier illisible
        }
        return props;
    }
}
