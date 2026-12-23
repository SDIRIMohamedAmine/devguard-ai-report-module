package net.devguard.analysis.ws.rest;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import jakarta.servlet.http.HttpServletRequest;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.service.api.dto.AnalysisStatusView;
import net.devguard.analysis.service.api.dto.ChatRequest;
import net.devguard.analysis.service.api.dto.PdfDocumentView;
import net.devguard.analysis.service.api.dto.PdfStatusView;
import net.devguard.analysis.service.api.dto.ReportSummaryView;
import net.devguard.analysis.service.api.dto.ReportView;
import net.devguard.analysis.service.api.dto.ScanSummaryView;
import net.devguard.analysis.ws.rest.security.JwtAuthFilter;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/api")
public class AnalysisRestController {

    private final AnalysisFacade analysisFacade;
    private final ChatFacade chatFacade;
    private final ObjectMapper objectMapper;
    private final ExecutorService chatExecutor =
            Executors.newCachedThreadPool(r -> {
                Thread t = new Thread(r, "chat-stream");
                t.setDaemon(true);
                return t;
            });

    public AnalysisRestController(AnalysisFacade analysisFacade,
                                  ChatFacade chatFacade,
                                  ObjectMapper objectMapper) {
        this.analysisFacade = analysisFacade;
        this.chatFacade = chatFacade;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/analyses/{scanId}")
    public ResponseEntity<AnalysisStatusView> requestAnalysis(@PathVariable String scanId,
                                                              HttpServletRequest request) {
        try {
            AnalysisStatusView status =
                    analysisFacade.requestAnalysis(scanId, currentUser(request));
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(status);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Catalogue des scans du module scan (sélecteur de l'interface), restreint
     * aux scans de l'utilisateur connecté (le module scan filtre sur
     * {@code X-User-Id}).
     * 200 avec la liste · 503 {error} si le module scan est injoignable ou
     * refuse le jeton (l'interface propose alors de réessayer).
     */
    @GetMapping("/scans")
    public ResponseEntity<?> listScans(HttpServletRequest request) {
        try {
            return ResponseEntity.ok(analysisFacade.listScans(currentUser(request)));
        } catch (IllegalStateException e) {
            String message = e.getMessage() == null ? "Module scan injoignable" : e.getMessage();
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", message));
        }
    }

    @GetMapping("/analyses/{scanId}")
    public ResponseEntity<AnalysisStatusView> getStatus(@PathVariable String scanId,
                                                        HttpServletRequest request) {
        return analysisFacade.getStatus(scanId, currentUser(request))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Historique des rapports (page « mes rapports ») : du plus recent au plus
     * ancien, avec l'image, la date et le nombre de vulnerabilites. Restreint
     * aux rapports de l'appelant.
     */
    @GetMapping("/reports")
    public ResponseEntity<List<ReportSummaryView>> listReports(HttpServletRequest request) {
        return ResponseEntity.ok(analysisFacade.listReports(currentUser(request)));
    }

    @GetMapping("/reports/{scanId}")
    public ResponseEntity<ReportView> getReport(@PathVariable String scanId,
                                                HttpServletRequest request) {
        return analysisFacade.getReport(scanId, currentUser(request))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/reports/{scanId}/pdf")
    public ResponseEntity<PdfStatusView> requestPdf(@PathVariable String scanId,
                                                    HttpServletRequest request) {
        PdfStatusView status =
                analysisFacade.requestReportPdf(scanId, currentUser(request));
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(status);
    }

    @GetMapping("/reports/{scanId}/pdf")
    public ResponseEntity<byte[]> getPdf(@PathVariable String scanId,
                                         HttpServletRequest request) {
        Optional<PdfDocumentView> doc =
                analysisFacade.getReportPdf(scanId, currentUser(request));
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

    /**
     * Conversation avec l'assistant IA, en flux SSE (text/event-stream).
     * Événements : token {t}, done {}, error {message}.
     * La validation du scan est faite avant d'ouvrir le flux → 404 propre.
     */
    @PostMapping(value = "/analyses/{scanId}/chat",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> chat(@PathVariable String scanId,
                                            @RequestBody ChatRequest request,
                                            HttpServletRequest httpRequest) {
        String userId = currentUser(httpRequest);
        if (analysisFacade.getStatus(scanId, userId).isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        if (request == null || request.message() == null || request.message().isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        SseEmitter emitter = new SseEmitter(0L);
        chatExecutor.submit(() -> {
            try {
                chatFacade.stream(scanId, request, new ChatFacade.ChatStreamListener() {
                    @Override
                    public void onToken(String token) {
                        send(emitter, "token", Map.of("t", token == null ? "" : token));
                    }

                    @Override
                    public void onComplete() {
                        send(emitter, "done", Map.of());
                        emitter.complete();
                    }

                    @Override
                    public void onError(String message) {
                        send(emitter, "error",
                                Map.of("message", message == null ? "Erreur" : message));
                        emitter.complete();
                    }
                });
            } catch (IllegalArgumentException e) {
                send(emitter, "error", Map.of("message", e.getMessage()));
                emitter.complete();
            } catch (RuntimeException e) {
                send(emitter, "error", Map.of("message", "Erreur serveur"));
                emitter.complete();
            }
        });
        emitter.onTimeout(emitter::complete);
        return ResponseEntity.ok(emitter);
    }

    private void send(SseEmitter emitter, String event, Map<String, String> data) {
        try {
            emitter.send(SseEmitter.event()
                    .name(event)
                    .data(objectMapper.writeValueAsString(data), MediaType.APPLICATION_JSON));
        } catch (Exception e) {
            // client déconnecté ou flux fermé : on abandonne en silence
            emitter.complete();
        }
    }

    /**
     * Claim {@code sub} pose par {@link JwtAuthFilter}, ou {@code null} quand
     * l'authentification est desactivee — auquel cas la faade n'applique
     * aucun controle d'acces (mode developpement).
     */
    private String currentUser(HttpServletRequest request) {
        Object attribute = request.getAttribute(JwtAuthFilter.USER_ATTRIBUTE);
        return attribute == null ? null : attribute.toString();
    }

    @PreDestroy
    void shutdownChatExecutor() {
        chatExecutor.shutdownNow();
    }
}
