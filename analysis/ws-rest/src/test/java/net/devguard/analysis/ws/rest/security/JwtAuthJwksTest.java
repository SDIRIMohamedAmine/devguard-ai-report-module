package net.devguard.analysis.ws.rest.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import net.devguard.analysis.service.api.AnalysisFacade;
import net.devguard.analysis.service.api.ChatFacade;
import net.devguard.analysis.ws.rest.AnalysisRestController;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.io.IOException;
import java.math.BigInteger;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.util.Base64;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Mode RS256 + JWKS : la cle publique est lue chez le service
 * d'authentification, la signature est verifiee en SHA256withRSA, et
 * {@code exp}/{@code nbf} sont controlés sans exigence d'{@code iss} ni
 * d'{@code aud} (claims que l'emetteur ne publie pas).
 *
 * <p>Le JWKS est servi par un {@link HttpServer} local sur un port ephemere,
 * comme le fait {@code HttpScanFacadeTest} pour le module scan.</p>
 */
class JwtAuthJwksTest {

    private static final String KNOWN = "scan-001";
    private static final String KID = "devguard-test-key";
    private static final String JWKS_PATH = "/.well-known/jwks.json";

    private static KeyPair keyPair;
    private static KeyPair otherKeyPair;
    private static HttpServer server;
    private static String jwksUrl;
    /** JWKS effectivement servi : permet de tester une rotation de cle. */
    private static final AtomicReference<String> servedJwks = new AtomicReference<>();

    private AnalysisFacade analysisFacade;
    private MockMvc mockMvc;

    @BeforeAll
    static void startJwks() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        keyPair = generator.generateKeyPair();
        otherKeyPair = generator.generateKeyPair();

        servedJwks.set(jwks(keyPair, KID));
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext(JWKS_PATH, JwtAuthJwksTest::serveJwks);
        server.start();
        jwksUrl = "http://127.0.0.1:" + server.getAddress().getPort() + JWKS_PATH;
    }

    @AfterAll
    static void stopJwks() {
        if (server != null) {
            server.stop(0);
        }
    }

    private static void serveJwks(HttpExchange exchange) throws IOException {
        byte[] body = servedJwks.get().getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(200, body.length);
        exchange.getResponseBody().write(body);
        exchange.close();
    }

    @BeforeEach
    void setUp() {
        servedJwks.set(jwks(keyPair, KID));
        analysisFacade = mock(AnalysisFacade.class);
        mockMvc = MockMvcBuilders.standaloneSetup(
                        new AnalysisRestController(
                                analysisFacade, mock(ChatFacade.class), new ObjectMapper(), ""))
                .addFilters(new JwtAuthFilter("", jwksUrl, new ObjectMapper()))
                .build();
    }

    private void knownScan() {
        when(analysisFacade.getStatus(anyString(), any()))
                .thenAnswer(inv -> Optional.of(
                        new net.devguard.analysis.service.api.dto.AnalysisStatusView(
                                inv.getArgument(0), "COMPLETED", null)));
    }

    @Test
    @DisplayName("Jeton RS256 valide : 200 et sujet expose aux controleurs")
    void validRs256TokenPassesThrough() throws Exception {
        knownScan();

        MvcResult result = mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, future())))
                .andExpect(status().isOk())
                .andReturn();

        assertEquals("alice", result.getRequest().getAttribute(JwtAuthFilter.USER_ATTRIBUTE));
    }

    @Test
    @DisplayName("Sans iss ni aud (les claims de Module A) : le jeton passe")
    void tokenWithoutIssuerOrAudienceIsAccepted() throws Exception {
        knownScan();

        // Le jeton de auth_guard ne porte ni iss ni aud : on ne doit pas les exiger.
        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, future())))
                .andExpect(status().isOk());

        verify(analysisFacade).getStatus(KNOWN, "alice");
    }

    @Test
    @DisplayName("iss et presents mais non verifies : le jeton passe quand meme")
    void foreignIssuerAndAudienceAreIgnored() throws Exception {
        knownScan();
        String payload = "{\"sub\":\"alice\",\"exp\":" + future()
                + ",\"iss\":\"https://auth-guard.local\",\"aud\":\"angular-shell\"}";

        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, payload)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Jeton expire : 401")
    void expiredTokenReturns401() throws Exception {
        knownScan();

        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, past())))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("nbf dans le futur : 401")
    void notYetValidTokenReturns401() throws Exception {
        knownScan();
        String payload = "{\"sub\":\"alice\",\"exp\":" + future()
                + ",\"nbf\":" + (System.currentTimeMillis() / 1000 + 600) + "}";

        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, payload)))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Signe par une autre cle : 401")
    void signatureFromAnotherKeyReturns401() throws Exception {
        knownScan();
        String token = mint(otherKeyPair, future());

        mockMvc.perform(get("/api/analyses/" + KNOWN).header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Payload modifie apres signature : 401")
    void tamperedPayloadReturns401() throws Exception {
        knownScan();
        String[] parts = mint(keyPair, future()).split("\\.");
        String forged = parts[0] + "." + b64("{\"sub\":\"mallory\",\"exp\":" + future() + "}")
                + "." + parts[2];

        mockMvc.perform(get("/api/analyses/" + KNOWN).header("Authorization", "Bearer " + forged))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("HS256 rejete en mode JWKS : 401 meme avec une signature correcte")
    void hs256TokenIsRejectedInJwksMode() throws Exception {
        knownScan();
        String body = b64("{\"alg\":\"HS256\",\"typ\":\"JWT\"}") + "."
                + b64("{\"sub\":\"alice\",\"exp\":" + future() + "}");
        String token = body + "." + hmac("n-importe-quel-secret", body);

        mockMvc.perform(get("/api/analyses/" + KNOWN).header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("JWKS injoignable : 401, le controleur n'est jamais atteint")
    void unreachableJwksRejectsEveryToken() throws Exception {
        knownScan();
        JwtAuthFilter offline = new JwtAuthFilter(
                "", "http://127.0.0.1:1" + JWKS_PATH, new ObjectMapper());
        MockMvc closed = MockMvcBuilders.standaloneSetup(
                        new AnalysisRestController(
                                analysisFacade, mock(ChatFacade.class), new ObjectMapper(), ""))
                .addFilters(offline)
                .build();

        closed.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, future())))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Rotation de cle : un kid inconnu declenche un rechargement du JWKS")
    void unknownKidTriggersJwksReload() throws Exception {
        knownScan();
        // Premier appel : le cache se remplit avec la cle actuelle.
        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(keyPair, future())))
                .andExpect(status().isOk());

        // Rotation : nouvelle cle publiee, ancienne cle encore en cache.
        servedJwks.set(jwks(otherKeyPair, "rotated-key"));
        mockMvc.perform(get("/api/analyses/" + KNOWN)
                        .header("Authorization", "Bearer " + mint(otherKeyPair, "rotated-key", "{\"sub\":\"alice\",\"exp\":" + future() + "}")))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Sans jeton : 401, le controleur n'est jamais atteint")
    void missingTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/analyses/" + KNOWN)).andExpect(status().isUnauthorized());

        verifyNoInteractions(analysisFacade);
    }

    @Test
    @DisplayName("Le mode JWKS est actif des qu'une URL est fournie")
    void jwksUrlEnablesTheFilter() {
        assertTrue(new JwtAuthFilter("", jwksUrl, new ObjectMapper()).isEnabled());
        assertTrue(new JwtAuthFilter("", jwksUrl, new ObjectMapper()).isJwksMode());
        assertTrue(new JwtAuthFilter("un-secret", jwksUrl, new ObjectMapper()).isJwksMode());
        assertFalse(new JwtAuthFilter("  ", "  ", new ObjectMapper()).isEnabled());
    }

    // --- fabrication des jetons RS256 ---

    private static long future() {
        return System.currentTimeMillis() / 1000 + 600;
    }

    private static long past() {
        return System.currentTimeMillis() / 1000 - 60;
    }

    /** {@code payload} permet de fournir un corps complet (iss, nbf...). */
    private static String mint(KeyPair keys, String payload) throws Exception {
        return mint(keys, KID, payload);
    }

    private static String mint(KeyPair keys, long exp) throws Exception {
        return mint(keys, KID, "{\"sub\":\"alice\",\"exp\":" + exp + "}");
    }

    private static String mint(KeyPair keys, String kid, String payload) throws Exception {
        String header = "{\"alg\":\"RS256\",\"typ\":\"JWT\",\"kid\":\"" + kid + "\"}";
        String body = b64(header) + "." + b64(payload);
        Signature signer = Signature.getInstance("SHA256withRSA");
        signer.initSign(keys.getPrivate());
        signer.update(body.getBytes(StandardCharsets.US_ASCII));
        return body + "." + b64(signer.sign());
    }

    private static String hmac(String secret, String body) throws Exception {
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return b64(mac.doFinal(body.getBytes(StandardCharsets.US_ASCII)));
    }

    private static String jwks(KeyPair keys, String kid) {
        java.security.interfaces.RSAPublicKey publicKey =
                (java.security.interfaces.RSAPublicKey) keys.getPublic();
        return "{\"keys\":[{\"kty\":\"RSA\",\"kid\":\"" + kid + "\",\"alg\":\"RS256\","
                + "\"n\":\"" + unsigned(publicKey.getModulus()) + "\","
                + "\"e\":\"" + unsigned(publicKey.getPublicExponent()) + "\"}]}";
    }

    private static String unsigned(BigInteger value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value.toByteArray());
    }

    private static String b64(String text) {
        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }

    private static String b64(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
