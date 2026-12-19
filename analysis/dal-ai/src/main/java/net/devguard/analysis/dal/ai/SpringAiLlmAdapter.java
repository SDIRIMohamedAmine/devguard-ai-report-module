package net.devguard.analysis.dal.ai;

import net.devguard.analysis.dal.api.LlmGateway;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

/**
 * Adaptateur LLM via Spring AI (ChatClient + OpenAI-compatible, ex. Groq Cloud).
 * Bascule automatique entre modeles gratuits : si un modele renvoie 429/quota,
 * on passe au suivant puis on place le modele en cooldown.
 */
@Component
public class SpringAiLlmAdapter implements LlmGateway {

    private static final Logger log = LoggerFactory.getLogger(SpringAiLlmAdapter.class);

    private final ChatClient chatClient;
    private final List<String> models;
    private final double temperature;
    private final long quotaCooldownMs;
    private final Map<String, Long> quotaUntil = new ConcurrentHashMap<>();
    private volatile String preferredModel;

    public SpringAiLlmAdapter(
            ChatClient.Builder chatClientBuilder,
            @Value("${devguard.llm.models}") String modelsCsv,
            @Value("${devguard.llm.temperature:0.1}") double temperature,
            @Value("${devguard.llm.quota-cooldown-minutes:15}") long cooldownMinutes) {
        this.chatClient = chatClientBuilder.build();
        List<String> parsed = new ArrayList<>();
        for (String m : modelsCsv.split(",")) {
            String trimmed = m.trim();
            if (!trimmed.isEmpty()) {
                parsed.add(trimmed);
            }
        }
        this.models = List.copyOf(parsed);
        this.temperature = temperature;
        this.quotaCooldownMs = cooldownMinutes * 60_000L;
        this.preferredModel = this.models.isEmpty() ? null : this.models.get(0);
        log.info("LLM via Spring AI ChatClient | modèles : {} | température : {}",
                this.models, this.temperature);
    }

    @Override
    @CircuitBreaker(name = "llm", fallbackMethod = "generateFallback")
    @Retry(name = "llm")
    public LlmResponse generate(LlmRequest request) {
        List<String> ordered = orderedModels();
        if (ordered.isEmpty()) {
            throw new IllegalStateException("Tous les modèles LLM sont en cooldown quota");
        }

        RuntimeException lastError = null;
        for (String model : ordered) {
            try {
                String content = callModel(request, model);
                if (content != null && !content.isBlank()) {
                    preferredModel = model;
                    log.info("LLM OK via Spring AI, modèle {}", model);
                    return new LlmResponse(content, model, true, null);
                }
                lastError = new IllegalStateException("Réponse vide du modèle " + model);
                log.warn("Modèle {} : réponse vide", model);
            } catch (QuotaException qe) {
                lastError = qe;
                long until = System.currentTimeMillis() + quotaCooldownMs;
                quotaUntil.put(model, until);
                log.warn("Modèle {} en quota (429) → cooldown {} min : {}",
                        model, quotaCooldownMs / 60_000L, qe.getMessage());
            } catch (RuntimeException e) {
                lastError = e;
                log.warn("Modèle {} en échec : {}", model, e.getMessage());
            }
        }
        throw lastError != null
                ? lastError
                : new IllegalStateException("Aucun modèle LLM disponible");
    }

    private String callModel(LlmRequest request, String model) {
        try {
            return chatClient.prompt()
                    .system(request.systemPrompt())
                    .user(request.userPrompt())
                    .options(OpenAiChatOptions.builder()
                            .withModel(model)
                            .withTemperature(temperature)
                            .build())
                    .call()
                    .content();
        } catch (RuntimeException e) {
            if (isQuotaError(e)) {
                throw new QuotaException(summarizeError(e));
            }
            throw e;
        }
    }

    /**
     * Streaming token par token, avec la même bascule de modèle que {@link #generate}.
     * Un modèle n'est abandonné que si aucun jeton n'a encore été émis : une fois
     * le flux démarré on ne peut plus changer sans casser la réponse en cours.
     */
    @Override
    public void stream(LlmRequest request, TokenListener listener) {
        List<String> ordered = orderedModels();
        if (ordered.isEmpty()) {
            listener.onError("Tous les modèles LLM sont en cooldown quota");
            return;
        }

        RuntimeException lastError = null;
        for (String model : ordered) {
            AtomicBoolean emitted = new AtomicBoolean(false);
            try {
                streamModel(request, model, token -> {
                    emitted.set(true);
                    listener.onToken(token);
                });
                if (emitted.get()) {
                    preferredModel = model;
                    log.info("LLM stream OK via Spring AI, modèle {}", model);
                    listener.onComplete(model);
                    return;
                }
                lastError = new IllegalStateException("Réponse vide du modèle " + model);
                log.warn("Modèle {} : flux vide", model);
            } catch (QuotaException qe) {
                if (emitted.get()) {
                    listener.onError(summarizeError(qe));
                    return;
                }
                lastError = qe;
                long until = System.currentTimeMillis() + quotaCooldownMs;
                quotaUntil.put(model, until);
                log.warn("Modèle {} en quota (429) → cooldown {} min : {}",
                        model, quotaCooldownMs / 60_000L, qe.getMessage());
            } catch (RuntimeException e) {
                if (emitted.get()) {
                    listener.onError(summarizeError(e));
                    return;
                }
                lastError = e;
                log.warn("Modèle {} en échec (stream) : {}", model, e.getMessage());
            }
        }
        listener.onError(lastError != null
                ? summarizeError(lastError)
                : "Aucun modèle LLM disponible");
    }

    private void streamModel(LlmRequest request, String model, Consumer<String> onToken) {
        try {
            chatClient.prompt()
                    .system(request.systemPrompt())
                    .user(request.userPrompt())
                    .options(OpenAiChatOptions.builder()
                            .withModel(model)
                            .withTemperature(temperature)
                            .build())
                    .stream()
                    .content()
                    .doOnNext(onToken)
                    .blockLast();
        } catch (RuntimeException e) {
            if (isQuotaError(e)) {
                throw new QuotaException(summarizeError(e));
            }
            throw e;
        }
    }

    /** Détecte 429 / rate-limit / quota dans la chaîne d'exceptions Spring AI. */
    private static boolean isQuotaError(Throwable t) {
        while (t != null) {
            String msg = t.getMessage();
            if (msg != null) {
                String m = msg.toLowerCase();
                if (m.contains("429") || m.contains("rate limit")
                        || m.contains("quota") || m.contains("too many requests")) {
                    return true;
                }
            }
            t = t.getCause();
        }
        return false;
    }

    /** Modèles hors cooldown, modèle préféré en premier s'il est dispo. */
    private List<String> orderedModels() {
        long now = System.currentTimeMillis();
        List<String> available = new ArrayList<>();
        List<String> cooling = new ArrayList<>();
        for (String m : models) {
            Long until = quotaUntil.get(m);
            if (until != null) {
                if (until > now) {
                    cooling.add(m);
                    continue;
                }
                quotaUntil.remove(m);
            }
            available.add(m);
        }
        String pref = preferredModel;
        if (pref != null && available.remove(pref)) {
            available.add(0, pref);
        }
        if (!cooling.isEmpty()) {
            log.debug("Modèles en cooldown quota : {}", cooling);
        }
        return available;
    }

    private static String summarizeError(Throwable e) {
        String msg = e.getMessage();
        if (msg == null || msg.isBlank()) {
            return e.getClass().getSimpleName();
        }
        String b = msg.replaceAll("\\s+", " ");
        return b.length() > 300 ? b.substring(0, 300) + "…" : b;
    }

    /** Erreur de quota / rate-limit (429) → bascule immédiate vers le modèle suivant. */
    static final class QuotaException extends RuntimeException {
        QuotaException(String message) {
            super(message);
        }
    }

    LlmResponse generateFallback(LlmRequest request, Throwable t) {
        log.warn("Circuit breaker/retry LLM ouvert : {}", t.getMessage());
        return LlmResponse.failure("LLM indisponible : " + t.getMessage());
    }
}
