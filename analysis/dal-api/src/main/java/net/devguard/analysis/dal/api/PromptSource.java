package net.devguard.analysis.dal.api;

import java.util.Optional;

/**
 * Port d'acces aux gabarits de prompt.
 *
 * <p>Permet de faire varier les consignes envoyees au modele (regles,
 * format de sortie, ton) sans recompilation : l'adaptateur lit un dossier
 * de fichiers sur disque. Le module fournit ses propres valeurs integrees
 * quand aucun fichier externe n'existe.</p>
 *
 * <p>Adaptateur : {@code dal-ai} ({@code FilePromptSource}).</p>
 */
public interface PromptSource {

    /**
     * Gabarit nomme, s'il est fourni par la source externe.
     *
     * @param name nom logique du gabarit, sans extension
     *              (par exemple {@code analysis-system})
     * @return le contenu du gabarit, ou {@link Optional#empty()} si la
     *         source n'en fournit pas
     */
    Optional<String> findPrompt(String name);
}
