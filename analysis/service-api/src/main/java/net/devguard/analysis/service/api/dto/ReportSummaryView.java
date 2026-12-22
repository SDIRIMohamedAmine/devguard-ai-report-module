package net.devguard.analysis.service.api.dto;

import java.time.Instant;

/**
 * Entree de la page « mes rapports » (GET /api/reports).
 * Volontairement plus leger que {@link ReportView} : pas de liste de
 * vulnerabilites, juste de quoi retrouver un scan et ouvrir son rapport.
 */
public record ReportSummaryView(
        String scanId,
        String image,
        String scannerVersion,
        String scanDate,
        String status,
        String pdfStatus,
        Instant createdAt,
        long vulnerabilityCount
) {
}
