package net.devguard.analysis.dal.ai;

import org.springframework.ai.document.MetadataMode;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.openai.OpenAiEmbeddingModel;
import org.springframework.ai.openai.OpenAiEmbeddingOptions;
import org.springframework.ai.openai.api.OpenAiApi;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.reactive.function.client.WebClient;

import java.net.http.HttpClient;
import java.time.Duration;

/**
 * Modèle d'embedding RAG branché sur un endpoint compatible OpenAI
 * (Jina, Mistral, HuggingFace router, OpenAI...).
 * Pointé sur {@code devguard.rag.embed.*} — distinct du chat Groq
 * ({@code spring.ai.openai.*}) qui n'expose pas de endpoint /embeddings.
 */
@Configuration
public class RagEmbeddingConfig {

    /**
     * Client HTTP borne pour les appels Spring AI (chat Groq).
     * Sans timeout, une reponse figee bloque indefiniment le worker
     * d'analyse : connect court, lecture bornee, HTTP/1.1 (evite les
     * stals HTTP/2 du client JDK).
     */
    @Bean
    public ClientHttpRequestFactory aiHttpFactory(
            @Value("${devguard.http.connect-timeout-seconds:5}") long connectSeconds,
            @Value("${devguard.http.read-timeout-seconds:60}") long readSeconds) {
        return httpFactory(connectSeconds, readSeconds);
    }

    /**
     * {@code RestClient.Builder} type-consomme par l'autoconfiguration
     * Spring AI (chat Groq) : lui aussi profite des timeouts ci-dessus.
     */
    @Bean
    @Primary
    public RestClient.Builder aiRestClientBuilder(ClientHttpRequestFactory aiHttpFactory) {
        return RestClient.builder().requestFactory(aiHttpFactory);
    }

    /**
     * Embeddings : lecture courte (une embedding unitaire se compte en
     * secondes). Depassement -> exception -> repli lexical gracieux dans
     * {@link VectorStoreKnowledgeIndex#tryEmbed} plutot qu'un blocage.
     */
    @Bean
    @Primary
    public EmbeddingModel ragEmbeddingModel(
            @Value("${devguard.rag.embed.base-url:https://api.jina.ai}") String baseUrl,
            @Value("${devguard.rag.embed.api-key:}") String apiKey,
            @Value("${devguard.rag.embed.model:jina-embeddings-v3}") String model,
            @Value("${devguard.rag.embed.connect-timeout-seconds:5}") long connectSeconds,
            @Value("${devguard.rag.embed.read-timeout-seconds:10}") long readSeconds) {
        // Builder dedie : ne pas partager l'instance injectee dans l'autoconfig
        // (OpenAiApi y ecrit baseUrl / en-tetes d'authentification).
        OpenAiApi api = new OpenAiApi(baseUrl, apiKey,
                RestClient.builder().requestFactory(httpFactory(connectSeconds, readSeconds)),
                WebClient.builder());
        return new OpenAiEmbeddingModel(api, MetadataMode.EMBED,
                OpenAiEmbeddingOptions.builder().withModel(model).build());
    }

    static ClientHttpRequestFactory httpFactory(long connectSeconds, long readSeconds) {
        HttpClient http = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(Math.max(1, connectSeconds)))
                .version(HttpClient.Version.HTTP_1_1)
                .build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(Math.max(1, readSeconds)));
        return factory;
    }
}
