package net.devguard.analysis.service.api.dto;

/**
 * Entrée du catalogue de scans (sélecteur de l'interface) : miroir du résumé
 * du module scan, sans donnée de vulnérabilité.
 */
public record ScanSummaryView(
        String scanId,
        String image,
        String scannerVersion,
        String scanDate,
        String status
) {
}
