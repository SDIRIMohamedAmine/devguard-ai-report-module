package net.devguard.analysis.infra.entity;

import jakarta.persistence.*;
import net.devguard.analysis.infra.enums.AnalysisStatus;
import net.devguard.analysis.infra.enums.PdfStatus;

import java.time.Instant;

@Entity
@Table(name = "analysis_report")
public class ReportEntity {

    @Id
    @Column(name = "scan_id")
    private String scanId;

    /**
     * Proprietaire du rapport : claim {@code sub} du JWT qui a declenche
     * l'analyse, ou {@code userId} du message Kafka. {@code null} = rapport
     * sans identite connue (donnee anterieure au controle d'acces).
     */
    @Column(name = "user_id")
    private String userId;

    @Embedded
    private ScanRef scanRef;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private AnalysisStatus status = AnalysisStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "pdf_status", nullable = false)
    private PdfStatus pdfStatus = PdfStatus.NOT_GENERATED;

    @Column(name = "pdf_path")
    private String pdfPath;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt;

    protected ReportEntity() {
    }

    public ReportEntity(String scanId, ScanRef scanRef) {
        this.scanId = scanId;
        this.scanRef = scanRef;
    }

    public void markInProgress() {
        this.status = AnalysisStatus.IN_PROGRESS;
        touch();
    }

    /** Fixe le proprietaire a la creation ; un rapport deja attribue ne change pas de main. */
    public void assignTo(String userId) {
        if (this.userId == null) {
            this.userId = userId;
        }
    }

    public void markCompleted() {
        this.status = AnalysisStatus.COMPLETED;
        touch();
    }

    public void markPartial(String error) {
        this.status = AnalysisStatus.PARTIAL;
        this.errorMessage = error;
        touch();
    }

    public void markFailed(String error) {
        this.status = AnalysisStatus.FAILED;
        this.errorMessage = error;
        touch();
    }

    public void markPdfGenerating() {
        this.pdfStatus = PdfStatus.GENERATING;
        touch();
    }

    public void markPdfReady(String path) {
        this.pdfStatus = PdfStatus.READY;
        this.pdfPath = path;
        touch();
    }

    public void markPdfFailed() {
        this.pdfStatus = PdfStatus.FAILED;
        touch();
    }

    private void touch() {
        this.updatedAt = Instant.now();
    }

    public String getScanId() {
        return scanId;
    }

    public String getUserId() {
        return userId;
    }

    public ScanRef getScanRef() {
        return scanRef;
    }

    public AnalysisStatus getStatus() {
        return status;
    }

    public PdfStatus getPdfStatus() {
        return pdfStatus;
    }

    public String getPdfPath() {
        return pdfPath;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
