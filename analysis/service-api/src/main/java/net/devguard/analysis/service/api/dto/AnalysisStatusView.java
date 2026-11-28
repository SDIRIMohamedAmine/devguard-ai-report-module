package net.devguard.analysis.service.api.dto;

public record AnalysisStatusView(
        String scanId,
        String status,
        String errorMessage
) {
}
