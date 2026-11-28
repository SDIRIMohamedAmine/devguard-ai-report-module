package net.devguard.analysis.service.api.dto;

import java.util.List;

public record ReportView(
        String scanId,
        String image,
        String scannerVersion,
        String scanDate,
        String status,
        String errorMessage,
        List<VulnerabilityView> vulnerabilities
) {
    public ReportView {
        vulnerabilities = vulnerabilities == null ? List.of() : List.copyOf(vulnerabilities);
    }

    public record VulnerabilityView(
            String cveId,
            String packageName,
            String installedVersion,
            String fixedVersion,
            String severity,
            String scannerDescription,
            String explanation,
            String impact,
            String recommendation,
            List<String> sources,
            boolean aiGenerated,
            boolean contextSufficient
    ) {
        public VulnerabilityView {
            sources = sources == null ? List.of() : List.copyOf(sources);
        }
    }
}
