package net.devguard.analysis.service.impl;

import java.util.List;
import java.util.Optional;

/**
 * Contrat minimal vers le module scan (façade publiée ScanFacade).
 * À remplacer par la dépendance sur le `service-api` du module scan
 * une fois ce module disponible (voir cahier des charges, section 6.2).
 */
public interface ScanFacadePort {

    /**
     * @param userId propriétaire du scan, transmis comme en-tête
     *               {@code X-User-Id}. Le module scan ne renvoie que les scans
     *               de cet utilisateur : sans en-tête la lecture répond 404.
     *               {@code null} = aucun contexte utilisateur (filtre JWT
     *               désactivé) et donc aucun résultat lisible.
     */
    Optional<ScanSummary> getScanSummary(String scanId, String userId);

    /** Même règle d'identification que {@link #getScanSummary}. */
    List<FindingDto> getFindings(String scanId, String userId);

    /**
     * Catalogue des scans connus du module scan : alimente le sélecteur de
     * l'interface (choix au lieu d'un identifiant tapé).
     * Module injoignable ou jeton refusé -&gt; IllegalStateException.
     * Restreint aux scans de {@code userId} (liste vide sans utilisateur).
     */
    List<ScanSummary> listScans(String userId);

    record ScanSummary(
            String scanId,
            String image,
            String scannerVersion,
            String scanDate,
            String status
    ) {
    }

    record FindingDto(
            String cveId,
            String packageName,
            String installedVersion,
            String fixedVersion,
            String severity,
            String scannerDescription,
            String layerOrSource
    ) {
    }
}
