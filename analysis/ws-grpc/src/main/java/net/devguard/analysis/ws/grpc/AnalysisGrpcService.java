package net.devguard.analysis.ws.grpc;

import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportView;
import net.devguard.analysis.v1.AnalysisFacadeGrpc;
import net.devguard.analysis.v1.AnalysisStatus;
import net.devguard.analysis.v1.GetReportRequest;
import net.devguard.analysis.v1.GetStatusRequest;
import net.devguard.analysis.v1.PdfDocument;
import net.devguard.analysis.v1.PdfStatus;
import net.devguard.analysis.v1.Report;
import net.devguard.analysis.v1.RequestAnalysisRequest;
import net.devguard.analysis.v1.RequestPdfRequest;
import net.devguard.analysis.v1.Vulnerability;

import java.util.List;

/**
 * Serveur gRPC de la facade {@code AnalysisFacade} (spec 6.3 : {@code ws-grpc}).
 *
 * <p>Ne voit que {@code service-api} — la règle {@code ws-* → service-api seule}
 * s'applique : aucune dépendance vers {@code service-impl}, {@code dal-*} ni
 * {@code infra}. Toute la traduction DTO gRPC vit ici.</p>
 *
 * <p>Mapping des erreurs :</p>
 * <ul>
 *   <li>{@link IllegalArgumentException} (scan introuvable) → {@code NOT_FOUND} ;</li>
 *   <li>absence de ressource ({@code Optional.empty()}) → {@code NOT_FOUND} ;</li>
 *   <li>toute autre exception → {@code INTERNAL} avec un message générique
 *       (le détail reste dans les logs côté serveur).</li>
 * </ul>
 */
public class AnalysisGrpcService extends AnalysisFacadeGrpc.AnalysisFacadeImplBase {

    private final AnalysisFacade facade;

    public AnalysisGrpcService(AnalysisFacade facade) {
        this.facade = facade;
    }

    @Override
    public void requestAnalysis(RequestAnalysisRequest request,
                                StreamObserver<AnalysisStatus> observer) {
        try {
            observer.onNext(toStatus(facade.requestAnalysis(request.getScanId(), null)));
            observer.onCompleted();
        } catch (Exception e) {
            observer.onError(toError(e));
        }
    }

    @Override
    public void getStatus(GetStatusRequest request, StreamObserver<AnalysisStatus> observer) {
        try {
            facade.getStatus(request.getScanId(), null)
                    .ifPresentOrElse(
                            status -> {
                                observer.onNext(toStatus(status));
                                observer.onCompleted();
                            },
                            () -> observer.onError(notFound(request.getScanId())));
        } catch (Exception e) {
            observer.onError(toError(e));
        }
    }

    @Override
    public void getReport(GetReportRequest request, StreamObserver<Report> observer) {
        try {
            facade.getReport(request.getScanId(), null)
                    .ifPresentOrElse(
                            report -> {
                                observer.onNext(toReport(report));
                                observer.onCompleted();
                            },
                            () -> observer.onError(notFound(request.getScanId())));
        } catch (Exception e) {
            observer.onError(toError(e));
        }
    }

    @Override
    public void requestReportPdf(RequestPdfRequest request,
                                 StreamObserver<PdfStatus> observer) {
        try {
            PdfStatusView view = facade.requestReportPdf(request.getScanId(), null);
            observer.onNext(PdfStatus.newBuilder()
                    .setScanId(view.scanId())
                    .setPdfStatus(view.pdfStatus())
                    .build());
            observer.onCompleted();
        } catch (Exception e) {
            observer.onError(toError(e));
        }
    }

    @Override
    public void getReportPdf(RequestPdfRequest request, StreamObserver<PdfDocument> observer) {
        try {
            facade.getReportPdf(request.getScanId(), null)
                    .ifPresentOrElse(
                            document -> {
                                observer.onNext(PdfDocument.newBuilder()
                                        .setScanId(document.scanId())
                                        .setContentType(document.contentType())
                                        .setContent(com.google.protobuf.ByteString
                                                .copyFrom(document.content()))
                                        .build());
                                observer.onCompleted();
                            },
                            () -> observer.onError(notFound(request.getScanId())));
        } catch (Exception e) {
            observer.onError(toError(e));
        }
    }

    private static AnalysisStatus toStatus(AnalysisStatusView view) {
        AnalysisStatus.Builder builder = AnalysisStatus.newBuilder()
                .setScanId(view.scanId() == null ? "" : view.scanId())
                .setStatus(view.status() == null ? "" : view.status());
        if (view.errorMessage() != null && !view.errorMessage().isBlank()) {
            builder.setErrorMessage(view.errorMessage());
        }
        return builder.build();
    }

    private static Report toReport(ReportView view) {
        Report.Builder builder = Report.newBuilder()
                .setScanId(nullToEmpty(view.scanId()))
                .setImage(nullToEmpty(view.image()))
                .setScannerVersion(nullToEmpty(view.scannerVersion()))
                .setScanDate(nullToEmpty(view.scanDate()))
                .setStatus(nullToEmpty(view.status()));
        if (view.errorMessage() != null && !view.errorMessage().isBlank()) {
            builder.setErrorMessage(view.errorMessage());
        }
        if (view.vulnerabilities() != null) {
            view.vulnerabilities().forEach(v -> builder.addVulnerabilities(toVulnerability(v)));
        }
        return builder.build();
    }

    private static Vulnerability toVulnerability(ReportView.VulnerabilityView view) {
        Vulnerability.Builder builder = Vulnerability.newBuilder()
                .setCveId(nullToEmpty(view.cveId()))
                .setPackageName(nullToEmpty(view.packageName()))
                .setInstalledVersion(nullToEmpty(view.installedVersion()))
                .setSeverity(nullToEmpty(view.severity()))
                .setAiGenerated(view.aiGenerated())
                .setContextSufficient(view.contextSufficient());
        setIfPresent(builder::setFixedVersion, view.fixedVersion());
        setIfPresent(builder::setScannerDescription, view.scannerDescription());
        setIfPresent(builder::setExplanation, view.explanation());
        setIfPresent(builder::setImpact, view.impact());
        setIfPresent(builder::setRecommendation, view.recommendation());
        if (view.sources() != null) {
            view.sources().forEach(builder::addSources);
        }
        return builder.build();
    }

    private static void setIfPresent(java.util.function.Consumer<String> setter, String value) {
        if (value != null && !value.isBlank()) {
            setter.accept(value);
        }
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private static io.grpc.StatusRuntimeException notFound(String scanId) {
        return Status.NOT_FOUND
                .withDescription("Ressource introuvable pour scan " + scanId)
                .asRuntimeException();
    }

    private static Throwable toError(Exception e) {
        if (e instanceof IllegalArgumentException) {
            return Status.NOT_FOUND
                    .withDescription(e.getMessage() == null ? "requete invalide" : e.getMessage())
                    .withCause(e)
                    .asRuntimeException();
        }
        return Status.INTERNAL
                .withDescription("erreur interne du module analysis")
                .withCause(e)
                .asRuntimeException();
    }
}
