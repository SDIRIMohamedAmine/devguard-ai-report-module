package net.devguard.analysis.ws.grpc;

import io.grpc.Server;
import io.grpc.ServerBuilder;
import net.devguard.analysis.service.api.AnalysisFacade;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Assemblage du serveur gRPC du module analysis (spec 6.3 : {@code ws-grpc}).
 *
 * <p>Le serveur est <b>désactivé par défaut</b> : activez-le avec
 * {@code devguard.grpc.enabled=true} (ou {@code -Ddevguard.grpc.enabled=true}).
 * Le port écoute sur {@code devguard.grpc.port} (défaut 9091, le module scan
 * utilisant 9090 pour son propre serveur).</p>
 *
 * <p>Le cycle de vie est déclaré sur le bean {@link Server} :
 * {@code initMethod = "start"} au démarrage, {@code destroyMethod = "stop"}
 * à l'arrêt — aucune gestion manuelle dans le code applicatif.</p>
 */
@Configuration
public class GrpcServerConfig {

    private static final Logger log = LoggerFactory.getLogger(GrpcServerConfig.class);

    /** Délégation à la façade publiée : seule dépendance autorisée de ws-*. */
    @Bean
    public AnalysisGrpcService analysisGrpcService(AnalysisFacade facade) {
        return new AnalysisGrpcService(facade);
    }

    @Bean(initMethod = "start", destroyMethod = "stop")
    @ConditionalOnProperty(name = "devguard.grpc.enabled", havingValue = "true")
    public Server grpcServer(AnalysisGrpcService service,
                             @Value("${devguard.grpc.port:9091}") int port) {
        log.info("[grpc] serveur analysis sur le port {} (facade AnalysisFacade)", port);
        return ServerBuilder.forPort(port)
                .addService(service)
                .build();
    }
}
