package net.devguard.analysis.service.impl;

import java.util.List;
import java.util.Optional;

/**
 * Contrat minimal vers le module scan (façade publiée ScanFacade).
 * À remplacer par la dépendance sur le `service-api` du module scan
 * une fois ce module disponible (voir cahier des charges, section 6.2).
 */
public interface ScanFacadePort {

    Optional<ScanSummary> getScanSummary(String scanId);

    List<FindingDto> getFindings(String scanId);

    /**
     * Catalogue des scans connus du module scan : alimente le sélecteur de
     * l'interface au lieu d'un identifiant tapé à la main.
     * Module injoignable -> IllegalStateException ; aucun scan -> liste vide.
     */
    List<ScanSummary> listScans();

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
