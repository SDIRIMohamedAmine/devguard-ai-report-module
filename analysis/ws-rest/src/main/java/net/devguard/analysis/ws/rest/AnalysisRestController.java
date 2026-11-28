package net.devguard.analysis.ws.rest;

import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportView;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api")
public class AnalysisRestController {

    private final AnalysisFacade analysisFacade;

    public AnalysisRestController(AnalysisFacade analysisFacade) {
        this.analysisFacade = analysisFacade;
    }

    @PostMapping("/analyses/{scanId}")
    public ResponseEntity<AnalysisStatusView> requestAnalysis(@PathVariable String scanId) {
        try {
            AnalysisStatusView status = analysisFacade.requestAnalysis(scanId);
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(status);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/analyses/{scanId}")
    public ResponseEntity<AnalysisStatusView> getStatus(@PathVariable String scanId) {
        return analysisFacade.getStatus(scanId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/reports/{scanId}")
    public ResponseEntity<ReportView> getReport(@PathVariable String scanId) {
        return analysisFacade.getReport(scanId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/reports/{scanId}/pdf")
    public ResponseEntity<PdfStatusView> requestPdf(@PathVariable String scanId) {
        PdfStatusView status = analysisFacade.requestReportPdf(scanId);
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(status);
    }

    @GetMapping("/reports/{scanId}/pdf")
    public ResponseEntity<byte[]> getPdf(@PathVariable String scanId) {
        Optional<PdfDocumentView> doc = analysisFacade.getReportPdf(scanId);
        if (doc.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        PdfDocumentView pdf = doc.get();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"report-" + scanId + ".pdf\"")
                .body(pdf.content());
    }
}
