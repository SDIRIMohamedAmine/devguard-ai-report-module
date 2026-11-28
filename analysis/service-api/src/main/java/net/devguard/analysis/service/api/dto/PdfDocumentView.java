package net.devguard.analysis.service.api.dto;

public record PdfDocumentView(
        String scanId,
        String contentType,
        byte[] content
) {
}
