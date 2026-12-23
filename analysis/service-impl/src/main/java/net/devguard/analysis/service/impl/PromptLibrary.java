package net.devguard.analysis.service.impl;

import net.devguard.analysis.dal.api.PromptSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Resout et instancie un gabarit de prompt.
 *
 * <p>Ordre de resolution : d'abord la source externe ({@code devguard.prompts.dir},
 * modifiable sans recompilation), ensuite la valeur integree du module
 * ({@code classpath:prompts/<nom>.txt}). Les jetons {@code {{nom}}} sont
 * remplaces par les valeurs fournie ; un jeton inconnu reste tel quel et est
 * signale en log.</p>
 */
@Component
public class PromptLibrary {

    private static final Logger log = LoggerFactory.getLogger(PromptLibrary.class);

    private static final String BUILTIN_PREFIX = "/prompts/";
    private static final String BUILTIN_SUFFIX = ".txt";

    /** Une seule alerte par gabarit : le repli est normal tant qu'aucun fichier n'existe. */
    private static final Set<String> BUILTIN_WARNED = ConcurrentHashMap.newKeySet();

    private final PromptSource source;

    public PromptLibrary(PromptSource source) {
        this.source = source;
    }

    /**
     * Gabarit instancie : resolution puis remplacement des jetons.
     *
     * @param name   nom du gabarit
     * @param values valeurs des jetons {@code {{nom}}}, jamais {@code null}
     */
    public String render(String name, Map<String, String> values) {
        String out = template(name);
        for (Map.Entry<String, String> e : values.entrySet()) {
            String value = e.getValue() == null ? "" : e.getValue();
            out = out.replace("{{" + e.getKey() + "}}", value);
        }
        if (out.contains("{{")) {
            log.warn("Prompt '{}' : jeton(s) non remplace(s) restant(s) dans le gabarit", name);
        }
        return out;
    }

    /** Gabarit brut, sans remplacement. */
    public String template(String name) {
        String external = source.findPrompt(name).orElse(null);
        if (external != null) {
            return external;
        }
        String builtin = builtin(name);
        if (builtin == null) {
            throw new IllegalStateException(
                    "Gabarit de prompt introuvable : " + name
                            + " (fichier " + name + ".txt absent du dossier de prompts "
                            + "et de la classe du module)");
        }
        if (BUILTIN_WARNED.add(name)) {
            log.info("Prompt '{}' : aucun fichier externe, valeur integree du module utilisee", name);
        }
        return builtin;
    }

    private String builtin(String name) {
        try (InputStream in = PromptLibrary.class.getResourceAsStream(BUILTIN_PREFIX + name + BUILTIN_SUFFIX)) {
            return in == null ? null : new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            log.warn("Lecture de la valeur integree '{}' impossible : {}", name, e.getMessage());
            return null;
        }
    }
}
