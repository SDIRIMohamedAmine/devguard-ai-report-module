package net.devguard.analysis.dal.ai;

import net.devguard.analysis.dal.api.PromptSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Lit les gabarits de prompt depuis un dossier sur disque
 * ({@code devguard.prompts.dir}), pour permettre de modifier les consignes
 * envoyees au modele <strong>sans toucher au code</strong>.
 *
 * <p>Chaque fichier est relance a chaque lecture si sa date de modification
 * a change : une edition est donc prise en compte a l'appel suivant, sans
 * redemarrage. Le fichier absent rend {@link Optional#empty()}, ce qui laisse
 * le module replier sur sa valeur integree.</p>
 */
@Component
public class FilePromptSource implements PromptSource {

    private static final Logger log = LoggerFactory.getLogger(FilePromptSource.class);

    /** Nom de gabarit : lettres, chiffres, tirets. Exclut tout chemin. */
    private static final String SAFE_NAME = "[a-z0-9][a-z0-9-]*";

    private final Path dir;
    private final Map<String, Cached> cache = new ConcurrentHashMap<>();

    public FilePromptSource(@Value("${devguard.prompts.dir:../prompts}") String dir) {
        this.dir = Path.of(dir);
        log.info("[prompts] dossier externe {} ({})",
                this.dir.toAbsolutePath().normalize(),
                Files.isDirectory(this.dir) ? "actif" : "absent, valeurs integrees utilisees");
    }

    @Override
    public Optional<String> findPrompt(String name) {
        if (name == null || !name.matches(SAFE_NAME)) {
            return Optional.empty();
        }
        Path file = dir.resolve(name + ".txt");
        try {
            if (!Files.isRegularFile(file)) {
                cache.remove(name);
                return Optional.empty();
            }
            long mtime = Files.getLastModifiedTime(file).toMillis();
            Cached hit = cache.get(name);
            if (hit != null && hit.mtime() == mtime) {
                return Optional.of(hit.content());
            }
            String content = Files.readString(file, StandardCharsets.UTF_8);
            cache.put(name, new Cached(mtime, content));
            log.debug("[prompts] {} charge depuis {}", name, file);
            return Optional.of(content);
        } catch (IOException e) {
            log.warn("[prompts] lecture impossible de {} : {}", file, e.getMessage());
            cache.remove(name);
            return Optional.empty();
        }
    }

    private record Cached(long mtime, String content) {
    }
}
