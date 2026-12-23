package net.devguard.analysis.app.scan;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import net.devguard.analysis.service.impl.ScanFacadePort.FindingDto;
import net.devguard.analysis.service.impl.ScanFacadePort.ScanSummary;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.Executors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Teste {@link HttpScanFacade} contre un serveur local qui rejoue exactement
 * le contrat du module scan (payloads de sa documentation).
 */
class HttpScanFacadeTest {

    /** Payloads pris tels quels dans la doc du module scan. */
    private static final String SUMMARY_JSON = """
            {"scanId":"scan-007","image":"billing-api:1.4","scannerVersion":"Trivy 0.76.2",\
            "scanDate":"2026-11-27T18:57:18Z","status":"TERMINATED"}""";

    private static final String FINDINGS_JSON = """
            [
              {"cveId":"CVE-2026-107891","packageName":"musl","installedVersion":"1.2.5-r3",\
               "fixedVersion":"1.2.5-r4","severity":"HIGH",\
               "scannerDescription":"musl libc before 1.2.7, when an untrusted regular expression is used with regcomp, has multiple integer overflows.",\
               "layerOrSource":"layer:sha256:08bc4e534116aa76b16015484b82eac51f9a593416feae9296c8a2d4bb7aa4a2"},
              {"cveId":"CVE-2025-68121","packageName":"stdlib","installedVersion":"v1.24.6",\
               "fixedVersion":null,"severity":"CRITICAL",\
               "scannerDescription":null,\
               "layerOrSource":"source:go.mod"}
            ]""";

    /**
     * Payloads reels, captures sur l'instance du Module D et recus dans sa
     * reponse du 3 decembre 2026 (scanner de simulation hors ligne).
     */
    private static final String REAL_SUMMARY_JSON = """
            {
              "scanId": "scan-001",
              "image": "nginx:1.24",
              "scannerVersion": "DevGuard Stub 1.0",
              "scanDate": "2026-12-03T11:42:06Z",
              "status": "TERMINATED"
            }""";

    private static final String REAL_FINDINGS_JSON = """
            [
              {
                "cveId": "CVE-2024-8416",
                "packageName": "openssl",
                "installedVersion": "1.1.1f",
                "fixedVersion": null,
                "severity": "CRITICAL",
                "scannerDescription": "Simulated CRITICAL vulnerability in openssl reported by the offline scanner stub.",
                "layerOrSource": "layer:sha256:4a84c9"
              },
              {
                "cveId": "CVE-2024-7463",
                "packageName": "curl",
                "installedVersion": "7.68.0",
                "fixedVersion": "7.68.0-patched",
                "severity": "HIGH",
                "scannerDescription": "Simulated HIGH vulnerability in curl reported by the offline scanner stub.",
                "layerOrSource": "layer:sha256:2ec62c"
              }
            ]""";

    private static HttpServer server;
    private static String baseUrl;
    private static volatile String lastPath;
    private static volatile String lastScannerToken;
    private static volatile String lastUserId;

    /** Utilisateur transmis comme X-User-Id (le module D filtre dessus). */
    private static final String USER_ID = "user-42";

    /** Catalogue renvoye par GET {base}/contract/scans (payload reel du Module D). */
    private static final String CATALOG_JSON = """
            [
              {"scanId":"scan-010","image":"alpine:3.20","scannerVersion":"Trivy 0.76.2",\
               "scanDate":"2026-11-27T20:06:57Z","status":"TERMINATED"},
              {"scanId":"scan-011","image":"alpine:3.20","scannerVersion":null,\
               "scanDate":"2026-11-27T20:06:57Z","status":"FAILED"}
            ]""";

    @BeforeAll
    static void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", HttpScanFacadeTest::handle);
        server.setExecutor(Executors.newSingleThreadExecutor());
        server.start();
        baseUrl = "http://127.0.0.1:" + server.getAddress().getPort() + "/api";
    }

    @AfterAll
    static void stopServer() {
        if (server != null) {
            server.stop(0);
        }
    }

    private static void handle(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        lastPath = path;
        lastScannerToken = exchange.getRequestHeaders().getFirst("X-Scanner-Token");
        lastUserId = exchange.getRequestHeaders().getFirst("X-User-Id");
        if (path.endsWith("/contract/scans")) {
            // Catalogue : 401 si le jeton est connu mais invalide.
            if ("mauvais-jeton".equals(lastScannerToken)) {
                respond(exchange, 401, "{\"error\":\"Missing or invalid X-Scanner-Token header\"}");
            } else {
                respond(exchange, 200, CATALOG_JSON);
            }
        } else if (path.contains("/scan-404/")) {
            respond(exchange, 404, "{\"error\":\"Scan introuvable\",\"scanId\":\"scan-404\"}");
        } else if (path.contains("/scan-401/")) {
            respond(exchange, 401, "{\"error\":\"Missing or invalid X-Scanner-Token header\"}");
        } else if (path.contains("/scan-reel/")) {
            respond(exchange, 200,
                    path.endsWith("/summary") ? REAL_SUMMARY_JSON : REAL_FINDINGS_JSON);
        } else if (path.contains("/scan-vide/")) {
            // Scan reel termine sans vulnerabilite : le Module D renvoie [] et non 404.
            respond(exchange, 200, path.endsWith("/summary") ? REAL_SUMMARY_JSON : "[]");
        } else if (path.endsWith("/summary")) {
            respond(exchange, 200, SUMMARY_JSON);
        } else if (path.endsWith("/findings")) {
            respond(exchange, 200, FINDINGS_JSON);
        } else {
            respond(exchange, 404, "{}");
        }
    }

    private static void respond(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json;charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }

    @Test
    @DisplayName("summary: parse le payload exact du module scan")
    void summaryParsesContractPayload() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        ScanSummary summary = facade.getScanSummary("scan-007", USER_ID).orElseThrow();

        assertEquals("scan-007", summary.scanId());
        assertEquals("billing-api:1.4", summary.image());
        assertEquals("Trivy 0.76.2", summary.scannerVersion());
        assertEquals("2026-11-27T18:57:18Z", summary.scanDate());
        assertEquals("TERMINATED", summary.status());
        // le chemin /api de la base URL est conserve
        assertEquals("/api/contract/scans/scan-007/summary", lastPath);
    }

    @Test
    @DisplayName("findings: parse le tableau, nulls compris")
    void findingsParsesContractPayload() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        List<FindingDto> findings = facade.getFindings("scan-007", USER_ID);

        assertEquals(2, findings.size());
        FindingDto first = findings.get(0);
        assertEquals("CVE-2026-107891", first.cveId());
        assertEquals("musl", first.packageName());
        assertEquals("1.2.5-r3", first.installedVersion());
        assertEquals("1.2.5-r4", first.fixedVersion());
        assertEquals("HIGH", first.severity());
        assertTrue(first.scannerDescription().startsWith("musl libc before"));
        assertEquals("/api/contract/scans/scan-007/findings", lastPath);

        FindingDto second = findings.get(1);
        assertEquals("CRITICAL", second.severity());
        assertNull(second.fixedVersion(), "fixedVersion null doit passer");
        assertNull(second.scannerDescription(), "scannerDescription null doit passer");
    }

    @Test
    @DisplayName("payload reel capture sur l'instance du Module D (3 dec. 2026)")
    void realModuleDPayloadIsParsed() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl, "jeton-reel");

        ScanSummary summary = facade.getScanSummary("scan-reel", USER_ID).orElseThrow();
        assertEquals("scan-001", summary.scanId());
        assertEquals("nginx:1.24", summary.image());
        assertEquals("DevGuard Stub 1.0", summary.scannerVersion());
        assertEquals("2026-12-03T11:42:06Z", summary.scanDate());
        assertEquals("TERMINATED", summary.status());
        assertEquals("/api/contract/scans/scan-reel/summary", lastPath);

        List<FindingDto> findings = facade.getFindings("scan-reel", USER_ID);
        assertEquals(2, findings.size());
        assertEquals("CVE-2024-8416", findings.get(0).cveId());
        assertEquals("openssl", findings.get(0).packageName());
        assertEquals("1.1.1f", findings.get(0).installedVersion());
        assertEquals("CRITICAL", findings.get(0).severity());
        assertNull(findings.get(0).fixedVersion(),
                "fixedVersion null du Module D doit passer tel quel");
        assertTrue(findings.get(0).scannerDescription().startsWith("Simulated CRITICAL"));
        assertEquals("layer:sha256:4a84c9", findings.get(0).layerOrSource());

        assertEquals("CVE-2024-7463", findings.get(1).cveId());
        assertEquals("7.68.0-patched", findings.get(1).fixedVersion());
        assertEquals("HIGH", findings.get(1).severity());
        assertEquals("layer:sha256:2ec62c", findings.get(1).layerOrSource());
    }

    @Test
    @DisplayName("scan termine sans vulnerabilite -> [] et non 404")
    void scanWithoutVulnerabilitiesGivesEmptyList() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl, "jeton-reel");

        assertEquals(List.of(), facade.getFindings("scan-vide", USER_ID),
                "le Module D repond [] pour un scan sans CVE, jamais un 404");
    }

    @Test
    @DisplayName("404 sur summary -> Optional.empty() (scan inconnu)")
    void summaryNotFoundIsEmpty() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        assertTrue(facade.getScanSummary("scan-404", USER_ID).isEmpty());
    }

    @Test
    @DisplayName("404 sur findings -> liste vide")
    void findingsNotFoundIsEmptyList() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        assertEquals(List.of(), facade.getFindings("scan-404", USER_ID));
    }

    @Test
    @DisplayName("slash final dans l'URL de base tolere")
    void trailingSlashIsTolerated() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl + "/");

        ScanSummary summary = facade.getScanSummary("scan-007", USER_ID).orElseThrow();

        assertEquals("scan-007", summary.scanId());
        assertEquals("/api/contract/scans/scan-007/summary", lastPath);
    }

    @Test
    @DisplayName("module hors ligne -> IllegalStateException explicite")
    void unreachableModuleFailsWithClearMessage() throws IOException {
        int freePort;
        try (ServerSocket socket = new ServerSocket(0)) {
            freePort = socket.getLocalPort();
        }
        String deadUrl = "http://127.0.0.1:" + freePort + "/api";
        HttpScanFacade facade = new HttpScanFacade(
                deadUrl, Duration.ofMillis(500), Duration.ofMillis(1000));

        IllegalStateException summaryError = assertThrows(
                IllegalStateException.class, () -> facade.getScanSummary("scan-007", USER_ID));
        assertTrue(summaryError.getMessage().contains("injoignable"),
                "message: " + summaryError.getMessage());
        assertTrue(summaryError.getMessage().contains(deadUrl),
                "message: " + summaryError.getMessage());

        assertThrows(IllegalStateException.class, () -> facade.getFindings("scan-007", USER_ID));
    }

    @Test
    @DisplayName("X-Scanner-Token envoye sur chaque requete quand configure")
    void scannerTokenHeaderIsSentWhenConfigured() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl, "secret-d");

        facade.getScanSummary("scan-007", USER_ID).orElseThrow();

        assertEquals("secret-d", lastScannerToken,
                "l'en-tete X-Scanner-Token doit porter le jeton configure");
    }

    @Test
    @DisplayName("pas d'en-tete X-Scanner-Token quand le jeton est vide")
    void noScannerTokenHeaderWhenBlank() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl, "   ");

        facade.getScanSummary("scan-007", USER_ID).orElseThrow();

        assertNull(lastScannerToken, "un jeton vide ne doit pas etre envoye");
    }

    @Test
    @DisplayName("401 du module scan -> consigne devguard.scan.token dans le message")
    void unauthorizedGivesActionableMessage() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl, "mauvais-jeton");

        IllegalStateException error = assertThrows(
                IllegalStateException.class, () -> facade.getScanSummary("scan-401", USER_ID));

        assertTrue(error.getMessage().contains("HTTP 401"), "message: " + error.getMessage());
        assertTrue(error.getMessage().contains("X-Scanner-Token"),
                "message: " + error.getMessage());
        assertTrue(error.getMessage().contains("devguard.scan.token"),
                "message: " + error.getMessage());
    }

    @Test
    @DisplayName("catalogue: GET /contract/scans parse le tableau du Module D")
    void listScansParsesCatalog() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        List<ScanSummary> scans = facade.listScans(USER_ID);

        assertEquals(2, scans.size());
        ScanSummary first = scans.get(0);
        assertEquals("scan-010", first.scanId());
        assertEquals("alpine:3.20", first.image());
        assertEquals("Trivy 0.76.2", first.scannerVersion());
        assertEquals("TERMINATED", first.status());
        assertNull(scans.get(1).scannerVersion(), "scannerVersion null du catalogue");
        assertEquals("FAILED", scans.get(1).status());
        assertEquals("/api/contract/scans", lastPath, "chemin catalogue sans segment scanId");
    }

    @Test
    @DisplayName("catalogue: 401 -> IllegalStateException avec la consigne du jeton")
    void listScansUnauthorizedGivesActionableMessage() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl, "mauvais-jeton");

        IllegalStateException error = assertThrows(
                IllegalStateException.class, () -> facade.listScans(USER_ID));

        assertTrue(error.getMessage().contains("catalogue"),
                "message: " + error.getMessage());
        assertTrue(error.getMessage().contains("devguard.scan.token"),
                "message: " + error.getMessage());
    }

    @Test
    @DisplayName("catalogue: module hors ligne -> IllegalStateException explicite")
    void listScansUnreachableFails() throws IOException {
        int freePort;
        try (ServerSocket socket = new ServerSocket(0)) {
            freePort = socket.getLocalPort();
        }
        HttpScanFacade facade = new HttpScanFacade(
                "http://127.0.0.1:" + freePort + "/api",
                Duration.ofMillis(500), Duration.ofMillis(1000));

        IllegalStateException error = assertThrows(
                IllegalStateException.class, () -> facade.listScans(USER_ID));

        assertTrue(error.getMessage().contains("injoignable"),
                "message: " + error.getMessage());
    }

    @Test
    @DisplayName("X-User-Id envoye sur summary, findings et catalogue")
    void userIdHeaderSentOnEveryRead() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        facade.getScanSummary("scan-007", USER_ID).orElseThrow();
        assertEquals(USER_ID, lastUserId, "summary doit porter X-User-Id");

        facade.getFindings("scan-007", USER_ID);
        assertEquals(USER_ID, lastUserId, "findings doit porter X-User-Id");

        facade.listScans(USER_ID);
        assertEquals(USER_ID, lastUserId, "catalogue doit porter X-User-Id");
    }

    @Test
    @DisplayName("sans utilisateur, X-User-Id n'est pas envoye (le module D repond 404)")
    void userIdHeaderOmittedWhenBlank() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        facade.getScanSummary("scan-007", null).orElseThrow();
        assertNull(lastUserId, "pas d'en-tete sans utilisateur");

        facade.getFindings("scan-007", "   ");
        assertNull(lastUserId, "pas d'en-tete pour un utilisateur vide");
    }

    @Test
    @DisplayName("X-User-Id est utilise tel quel, sans reecriture de casse")
    void userIdHeaderPreservesCase() {
        HttpScanFacade facade = new HttpScanFacade(baseUrl);

        facade.listScans("Alice@DevGuard");

        assertEquals("Alice@DevGuard", lastUserId);
    }
}
