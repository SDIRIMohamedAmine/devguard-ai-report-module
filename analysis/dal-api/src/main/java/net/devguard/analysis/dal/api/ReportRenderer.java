package net.devguard.analysis.dal.api;

/**
 * Port de rendu du rapport structuré en PDF.
 * Adaptateur : dal-pdf.
 */
public interface ReportRenderer {

    byte[] render(ReportContent content);

    record ReportContent(
            String scanId,
            String image,
            String scannerVersion,
            String scanDate,
            String generatedAt,
            String status,
            String errorMessage,
            java.util.List<VulnerabilityRow> vulnerabilities,
            java.util.List<String> footerNotes
    ) {
    }

    record VulnerabilityRow(
            String cveId,
            String packageName,
            String installedVersion,
            String fixedVersion,
            String severity,
            String scannerDescription,
            String explanation,
            String impact,
            String recommendation,
            java.util.List<String> sources,
            boolean aiGenerated,
            boolean contextSufficient
    ) {
    }
}
