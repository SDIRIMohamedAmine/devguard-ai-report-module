package net.devguard.analysis.ws.rest;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Autorise les origines front à appeler l'API.
 * Front React en dev (Vite : 5173) + shell Angular de Module A, tous deux
 * joignables par IP Tailscale sur des ports variables.
 *
 * <p>Les valeurs sont traitées comme des motifs ({@link CorsConfiguration#setAllowedOriginPatterns}) :
 * un {@code *} est un suffixe libre. Une origine exacte sans {@code *} reste acceptée à
 * l'identique. C'est ce qui couvre le réseau d'intégration sans devoir mémoriser chaque
 * IP et chaque port : {@code http://100.*} (plage Tailscale), {@code https://*.ts.net}
 * (serve Tailscale), {@code http://localhost:*} (Vite, preview, tunnels).</p>
 *
 * <p>Attention : la propriété {@code devguard.cors.allowed-origins} est définie dans
 * {@code application.properties} et l'emporte sur la valeur par défaut ci-dessous.</p>
 *
 * <p>C'est un {@link CorsFilter} et non un {@code WebMvcConfigurer} : le filtre
 * s'exécute avant {@link net.devguard.analysis.ws.rest.security.JwtAuthFilter},
 * ce qui laisse les préflights CORS passer sans jeton et fait porter les en-têtes
 * CORS par les réponses 401.</p>
 */
@Configuration
public class CorsConfig {

    private final List<String> allowedOrigins;

    public CorsConfig(
            @Value("${devguard.cors.allowed-origins:http://localhost:*,http://127.0.0.1:*,http://100.*,https://*.ts.net}")
            String originsCsv) {
        this.allowedOrigins = Arrays.stream(originsCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    @Bean
    public FilterRegistrationBean<CorsFilter> corsFilterRegistration() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);
        // Bundle UI servi statiquement : requis si l'hote le charge en
        // import() dynamique (ESM trans-origine) plutot qu'en <script>.
        source.registerCorsConfiguration("/ai-page/**", configuration);

        FilterRegistrationBean<CorsFilter> registration =
                new FilterRegistrationBean<>(new CorsFilter(source));
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return registration;
    }
}
