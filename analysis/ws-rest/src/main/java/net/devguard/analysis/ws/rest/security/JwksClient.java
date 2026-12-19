package net.devguard.analysis.ws.rest.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.math.BigInteger;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.time.Duration;
import java.util.Base64;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import java.util.Optional;

/**
 * Client JWKS minimal : recupere les cles publiques RS256 publiees par le
 * service d'authentification (auth_guard) et les met en cache.
 *
 * <p>Aucune dependance externe : {@link HttpClient} du JDK et Jackson, deja
 * presents dans ce module. Le cache evite un appel reseau par requete ; il est
 * rejoue quand il expire, ou des que le {@code kid} recu est inconnu (rotation
 * de cle). Si le reseau echoue mais qu'une cle est deja en cache, l'ancienne
 * valeur est conservée pour ne pas couper l'API pour une coupure batarde.</p>
 *
 * <p>Seules les cles {@code kty=RSA} sont acceptees. Aucune verification
 * d'{@code iss} ni d'{@code aud} : le service emetteur n'en publie pas.</p>
 */
final class JwksClient {

    private static final Logger log = LoggerFactory.getLogger(JwksClient.class);

    private static final String KEY_TYPE = "RSA";
    private static final Duration FETCH_TIMEOUT = Duration.ofSeconds(5);

    private final String jwksUrl;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final long ttlMillis;

    private Object lock = new Object();
    private Map<String, PublicKey> keys = Map.of();
    private long fetchedAt;

    JwksClient(String jwksUrl, ObjectMapper objectMapper, Duration ttl) {
        this.jwksUrl = jwksUrl;
        this.objectMapper = objectMapper;
        this.ttlMillis = ttl.toMillis();
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(FETCH_TIMEOUT)
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    /**
     * @param kid identifiant de cle porte par l'en-tete du jeton ; peut etre nul.
     * @return la cle publique correspondante, ou vide si elle est introuvable.
     */
    Optional<PublicKey> resolve(String kid) {
        synchronized (lock) {
            long age = System.currentTimeMillis() - fetchedAt;
            if (keys.isEmpty() || age >= ttlMillis) {
                refresh();
            }
            if (kid != null && !kid.isEmpty()) {
                PublicKey key = keys.get(kid);
                if (key != null) {
                    return Optional.of(key);
                }
                // Rotation de cle : le cache est a jour mais ignore ce kid.
                refresh();
                return Optional.ofNullable(keys.get(kid));
            }
            // Pas de kid : on accepte l'unique cle publiee, sinon le jeton est ambigu.
            if (keys.size() == 1) {
                return Optional.of(keys.values().iterator().next());
            }
            return Optional.empty();
        }
    }

    /** Recharge le document. En echec, le cache precedent est conserve. */
    private void refresh() {
        long previousFetchedAt = fetchedAt;
        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(jwksUrl))
                    .timeout(FETCH_TIMEOUT)
                    .header("Accept", "application/json")
                    .GET()
                    .build();
            HttpResponse<String> response =
                    httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) {
                throw new IOException("JWKS HTTP " + response.statusCode());
            }
            Map<String, PublicKey> parsed = parse(response.body());
            if (parsed.isEmpty()) {
                throw new IOException("JWKS sans cle RSA utilisable");
            }
            keys = parsed;
            fetchedAt = System.currentTimeMillis();
            log.debug("JWKS recharge depuis {} : {} cle(s)", jwksUrl, parsed.size());
        } catch (IOException | InterruptedException | RuntimeException ex) {
            if (Thread.currentThread().isInterrupted()) {
                Thread.currentThread().interrupt();
            }
            if (keys.isEmpty()) {
                log.warn("JWKS inaccessible ({}) : {}", jwksUrl, ex.toString());
            } else {
                // Cache perime mais utilisable : on garde les anciennes cles.
                fetchedAt = previousFetchedAt;
                log.warn("JWKS inaccessible ({}) : conservation du cache ({} cle(s))",
                        jwksUrl, keys.size());
            }
        }
    }

    /** Decoupe {@code { "keys": [ { "kid", "kty", "n", "e" } ] }}. */
    private Map<String, PublicKey> parse(String body) throws IOException {
        JsonNode root = objectMapper.readTree(body);
        JsonNode list = root == null ? null : root.get("keys");
        if (list == null || !list.isArray()) {
            return Map.of();
        }
        Map<String, PublicKey> parsed = new HashMap<>();
        for (Iterator<JsonNode> it = list.elements(); it.hasNext(); ) {
            JsonNode jwk = it.next();
            if (!KEY_TYPE.equals(jwk.path("kty").asText())) {
                continue;
            }
            String kid = jwk.path("kid").asText(null);
            PublicKey key = toPublicKey(jwk);
            if (key != null) {
                parsed.putIfAbsent(kid == null ? "" : kid, key);
            }
        }
        return parsed;
    }

    private static PublicKey toPublicKey(JsonNode jwk) {
        try {
            String modulus = jwk.path("n").asText(null);
            String exponent = jwk.path("e").asText(null);
            if (modulus == null || exponent == null) {
                return null;
            }
            BigInteger n = new BigInteger(1, base64Url(modulus));
            BigInteger e = new BigInteger(1, base64Url(exponent));
            return KeyFactory.getInstance(KEY_TYPE).generatePublic(new RSAPublicKeySpec(n, e));
        } catch (GeneralSecurityException | RuntimeException ex) {
            log.debug("JWK RSA illisible : {}", ex.toString());
            return null;
        }
    }

    private static byte[] base64Url(String encoded) {
        String padded = encoded;
        int remainder = padded.length() % 4;
        if (remainder == 2) {
            padded += "==";
        } else if (remainder == 3) {
            padded += "=";
        } else if (remainder == 1) {
            throw new IllegalArgumentException("base64url invalide");
        }
        return Base64.getUrlDecoder().decode(padded);
    }
}
