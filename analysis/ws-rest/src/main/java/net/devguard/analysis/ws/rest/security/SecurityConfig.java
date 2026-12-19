package net.devguard.analysis.ws.rest.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

/**
 * Ordre des filtres : CORS d'abord ({@code HIGHEST_PRECEDENCE}), puis le jeton.
 * Sans cet ordre, un préflight ou une erreur 401 ne recevrait pas les en-têtes CORS
 * et le navigateur masquerait la cause réelle.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public FilterRegistrationBean<JwtAuthFilter> jwtAuthFilter(
            ObjectMapper objectMapper,
            @Value("${devguard.security.shared-secret:}") String sharedSecret,
            @Value("${devguard.security.jwks-url:}") String jwksUrl) {
        FilterRegistrationBean<JwtAuthFilter> registration =
                new FilterRegistrationBean<>(new JwtAuthFilter(sharedSecret, jwksUrl, objectMapper));
        registration.addUrlPatterns("/api/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 1);
        return registration;
    }
}
