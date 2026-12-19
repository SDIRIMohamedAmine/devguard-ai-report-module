package net.devguard.analysis.dal.ai;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.ai.embedding.EmbeddingModel;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Verifie qu'un endpoint d'embedding qui n'ecoute plus (reponse figee)
 * fait échouer proprement l'appel au lieu de bloquer indéfiniment le
 * worker d'analyse : sans timeout, l'analyse restait IN_PROGRESS sans
 * fin (blocage observe sur 26+ min avec l'API Jina).
 */
class RagEmbeddingTimeoutTest {

    @Test
    @DisplayName("endpoint d'embedding fige -> exception rapide, jamais un blocage")
    void stalledEmbeddingEndpointFailsFast() throws Exception {
        CountDownLatch release = new CountDownLatch(1);
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            try {
                release.await(60, TimeUnit.SECONDS);
                exchange.sendResponseHeaders(500, -1);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } catch (IOException ignored) {
                // le client est déjà parti (timeout)
            } finally {
                exchange.close();
            }
        });
        server.start();

        ExecutorService caller = Executors.newSingleThreadExecutor();
        try {
            EmbeddingModel model = new RagEmbeddingConfig().ragEmbeddingModel(
                    "http://127.0.0.1:" + server.getAddress().getPort(),
                    "test-key", "test-model", 1, 1);

            Future<?> call = caller.submit(() -> model.embed("texte de test"));
            Throwable failure = null;
            try {
                call.get(20, TimeUnit.SECONDS);
            } catch (TimeoutException e) {
                throw new AssertionError(
                        "l'appel d'embedding n'a jamais été borné par les timeouts", e);
            } catch (Exception e) {
                failure = e.getCause() != null ? e.getCause() : e;
            }

            assertNotNull(failure, "un endpoint fige doit produire une exception, pas un gel");
            assertTrue(failure.getMessage() != null && !failure.getMessage().isBlank(),
                    "l'erreur doit être explicable : " + failure);
        } finally {
            release.countDown();
            server.stop(0);
            caller.shutdownNow();
        }
    }
}
