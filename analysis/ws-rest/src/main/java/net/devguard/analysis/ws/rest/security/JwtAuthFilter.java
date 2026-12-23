package net.devguard.analysis.ws.rest.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.time.Duration;
import java.util.Base64;

/**
 * Controle d'acces de l'API : exige un jeton JWT valide avant tout controleur.
 *
 * <p>Deux modes, selectionnes par configuration (le mode JWKS l'emporte s'il
 * est defini) :</p>
 *
 * <ul>
 *   <li><b>RS256 + JWKS</b> ({@code devguard.security.jwks-url}) : la cle
 *       publique est lue chez le service d'authentification (auth_guard) et la
 *       signature est verifiee avec {@code SHA256withRSA}. {@code exp} et
 *       {@code nbf} sont controlés quand ils sont presents ; <b>aucune</b>
 *       verification d'{@code iss} ni d'{@code aud}, le service emetteur n'en
 *       publie pas. Le sujet lu est {@code sub}.</li>
 *   <li><b>HS256 + secret partage</b> ({@code devguard.security.shared-secret})
 *       : historique de developpement et de test.</li>
 * </ul>
 *
 * <p>Si aucune des deux proprietes n'est renseignee, l'API reste ouverte
 * (prototype, tests, CI) et un avertissement est loggue au demarrage. Les
 * preflights CORS et les chemins hors {@code /api} sont excludes, de meme que
 * {@link #SCAN_NOTIFICATION_PATH} (authentifie par {@code X-Scanner-Token}).
 * Les requetes sans jeton ne passent jamais au controleur.</p>
 */
public class JwtAuthFilter extends OncePerRequestFilter {

    /** Attribut de requete portant le sujet du jeton, lisible par les controleurs. */
    public static final String USER_ATTRIBUTE = "devguard.userId";

    /**
     * Notification de scan termine envoyee par le module scan (Module D) :
     * ce service-to-service n'a pas de jeton utilisateur, il s'authentifie
     * avec {@code X-Scanner-Token} gere par le controleur. Sans cette
     * exemption, le filtre repondrait 401 avant meme l'entree dans la route.
     */
    public static final String SCAN_NOTIFICATION_PATH = "/api/analysis/scan-completed";

    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    private static final String BEARER_PREFIX = "Bearer ";
    private static final String HS256 = "HS256";
    private static final String RS256 = "RS256";
    private static final String MAC_ALGORITHM = "HmacSHA256";
    private static final String SIGNATURE_ALGORITHM = "SHA256withRSA";
    private static final Duration JWKS_TTL = Duration.ofMinutes(5);

    private final String sharedSecret;
    private final ObjectMapper objectMapper;
    private final JwksClient jwksClient;

    public JwtAuthFilter(
            @Value("${devguard.security.shared-secret:}") String sharedSecret,
            ObjectMapper objectMapper) {
        this(sharedSecret, "", objectMapper);
    }

    public JwtAuthFilter(
            @Value("${devguard.security.shared-secret:}") String sharedSecret,
            @Value("${devguard.security.jwks-url:}") String jwksUrl,
            ObjectMapper objectMapper) {
        this.sharedSecret = sharedSecret == null ? "" : sharedSecret.trim();
        String url = jwksUrl == null ? "" : jwksUrl.trim();
        this.objectMapper = objectMapper;
        this.jwksClient = url.isEmpty() ? null : new JwksClient(url, objectMapper, JWKS_TTL);
        if (isJwksMode()) {
            log.info(
                    "Controle d'acces JWT actif sur /api/** (RS256, JWKS {})",
                    url);
        } else if (isEnabled()) {
            log.info("Controle d'acces JWT actif sur /api/** (secret partage HS256)");
        } else {
            log.warn(
                    "Controle d'acces JWT desactive : ni devguard.security.jwks-url ni"
                            + " devguard.security.shared-secret, l'API /api/** est ouverte");
        }
    }

    /** Vrai si la verification se fait contre le JWKS du service d'authentification. */
    public boolean isJwksMode() {
        return jwksClient != null;
    }

    public boolean isEnabled() {
        return isJwksMode() || !sharedSecret.isEmpty();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!isEnabled()) {
            return true;
        }
        // Le preflight CORS ne porte pas de jeton : CorsFilter le traite en amont.
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String uri = request.getRequestURI();
        if (uri == null) {
            return true;
        }
        // Notification du module scan : authentification par X-Scanner-Token.
        if (SCAN_NOTIFICATION_PATH.equals(uri)) {
            return true;
        }
        return !uri.startsWith("/api");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null
                || !header.regionMatches(true, 0, BEARER_PREFIX, 0, BEARER_PREFIX.length())) {
            reject(response, "Jeton d'authentification absent");
            return;
        }

        String token = header.substring(BEARER_PREFIX.length()).trim();
        String subject = verify(token);
        if (subject == null) {
            reject(response, "Jeton invalide ou expiré");
            return;
        }

        if (!subject.isEmpty()) {
            request.setAttribute(USER_ATTRIBUTE, subject);
        }
        filterChain.doFilter(request, response);
    }

    private void reject(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer realm=\"devguard\"");
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter()
                .write("{\"error\":\"unauthorized\",\"message\":\"" + message + "\"}");
    }

    /** @return le sujet {@code sub} du jeton, ou {@code null} si le jeton est rejete. */
    private String verify(String token) {
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            return null;
        }

        byte[] headerJson = decodeBase64Url(parts[0]);
        byte[] payloadJson = decodeBase64Url(parts[1]);
        byte[] signature = decodeBase64Url(parts[2]);
        if (headerJson == null || payloadJson == null || signature == null) {
            return null;
        }

        try {
            JsonNode header = objectMapper.readTree(headerJson);
            if (header == null) {
                return null;
            }
            String algorithm = header.path("alg").asText();

            if (isJwksMode()) {
                if (!RS256.equals(algorithm) || !verifyRsa(parts, header, signature)) {
                    return null;
                }
            } else {
                if (!HS256.equals(algorithm)) {
                    return null;
                }
                byte[] expected = sign(parts[0] + "." + parts[1]);
                if (!MessageDigest.isEqual(expected, signature)) {
                    return null;
                }
            }

            JsonNode payload = objectMapper.readTree(payloadJson);
            if (payload == null || !withinValidityPeriod(payload)) {
                return null;
            }

            JsonNode sub = payload.get("sub");
            return sub == null || sub.isNull() ? "" : sub.asText();
        } catch (IOException | GeneralSecurityException ex) {
            log.debug("Jeton rejete : {}", ex.toString());
            return null;
        }
    }

    private boolean verifyRsa(String[] parts, JsonNode header, byte[] signature) {
        String kid = header.path("kid").asText(null);
        PublicKey key = jwksClient.resolve(kid).orElse(null);
        if (key == null) {
            log.debug("Aucune cle publique JWKS pour kid={}", kid);
            return false;
        }
        try {
            Signature verifier = Signature.getInstance(SIGNATURE_ALGORITHM);
            verifier.initVerify(key);
            verifier.update((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));
            return verifier.verify(signature);
        } catch (GeneralSecurityException ex) {
            log.debug("Signature RS256 invalide : {}", ex.toString());
            return false;
        }
    }

    /**
     * Controle de peremption. {@code exp} rejette un jeton passe, {@code nbf}
     * rejette un jeton pas encore valable ; les deux sont facultatifs, comme
     * cote emetteur. {@code iss} et {@code aud} ne sont pas verifies.
     */
    private static boolean withinValidityPeriod(JsonNode payload) {
        long now = System.currentTimeMillis();
        JsonNode exp = payload.get("exp");
        if (exp != null && exp.isNumber() && exp.asLong() * 1_000L < now) {
            return false;
        }
        JsonNode nbf = payload.get("nbf");
        if (nbf != null && nbf.isNumber() && nbf.asLong() * 1_000L > now) {
            return false;
        }
        return true;
    }

    private byte[] sign(String signingInput) throws GeneralSecurityException {
        Mac mac = Mac.getInstance(MAC_ALGORITHM);
        mac.init(new SecretKeySpec(sharedSecret.getBytes(StandardCharsets.UTF_8), MAC_ALGORITHM));
        return mac.doFinal(signingInput.getBytes(StandardCharsets.US_ASCII));
    }

    /**
     * Decodage Base64URL sans padding (forme JWT). Un quantum final de 2 ou 3
     * caracteres est valide et doit etre complete, sinon le jeton est rejete.
     */
    private static byte[] decodeBase64Url(String encoded) {
        if (encoded.isEmpty()) {
            return null;
        }
        String padded = encoded;
        int remainder = padded.length() % 4;
        if (remainder == 2) {
            padded += "==";
        } else if (remainder == 3) {
            padded += "=";
        } else if (remainder == 1) {
            return null;
        }
        try {
            return Base64.getUrlDecoder().decode(padded);
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }
}
