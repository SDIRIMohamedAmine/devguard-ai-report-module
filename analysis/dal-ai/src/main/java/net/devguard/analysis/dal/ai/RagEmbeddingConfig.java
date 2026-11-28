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

/**
 * Modèle d'embedding RAG branché sur un endpoint compatible OpenAI
 * (Jina, Mistral, HuggingFace router, OpenAI...).
 * Pointé sur {@code devguard.rag.embed.*} — distinct du chat Groq
 * ({@code spring.ai.openai.*}) qui n'expose pas de endpoint /embeddings.
 */
@Configuration
public class RagEmbeddingConfig {

    @Bean
    @Primary
    public EmbeddingModel ragEmbeddingModel(
            @Value("${devguard.rag.embed.base-url:https://api.jina.ai}") String baseUrl,
            @Value("${devguard.rag.embed.api-key:}") String apiKey,
            @Value("${devguard.rag.embed.model:jina-embeddings-v3}") String model) {
        OpenAiApi api = new OpenAiApi(baseUrl, apiKey);
        return new OpenAiEmbeddingModel(api, MetadataMode.EMBED,
                OpenAiEmbeddingOptions.builder().withModel(model).build());
    }
}
