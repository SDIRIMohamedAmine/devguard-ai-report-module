package net.devguard.analysis.app;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchRule;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

/**
 * Tests d'architecture Pyramid pour le module analysis.
 * Étend PyramidBoundaryTest du squelette aux nouveaux packages
 * (dal.http, dal.ai, dal.cache, dal.pdf, dal.messaging, ws.messaging).
 */
class PyramidBoundaryTest {

    private static JavaClasses classes;

    @BeforeAll
    static void importClasses() {
        classes = new ClassFileImporter()
                .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                .importPackages("net.devguard.analysis");
    }

    @Test
    @DisplayName("ws-* dépend uniquement de service-api")
    void wsShouldDependOnlyOnServiceApi() {
        ArchRule rule = noClasses()
                .that().resideInAPackage("..ws..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "..service.impl..",
                        "..dal..",
                        "..infra..")
                .because("la règle de convergence Pyramid : ws ne dépend que de service-api");

        rule.check(classes);
    }

    @Test
    @DisplayName("service-impl ne dépend que de dal-api (pas d'adaptateurs concrets)")
    void serviceImplShouldDependOnlyOnDalApi() {
        ArchRule rule = noClasses()
                .that().resideInAPackage("..service.impl..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "..dal.jpa..",
                        "..dal.http..",
                        "..dal.ai..",
                        "..dal.cache..",
                        "..dal.pdf..",
                        "..dal.messaging..")
                .because("service-impl ne voit que les ports de dal-api, jamais les adaptateurs");

        rule.check(classes);
    }

    @Test
    @DisplayName("service-impl ne dépend pas de Spring AI, Kafka, Caffeine ni client HTTP")
    void serviceImplShouldNotDependOnInfrastructureLibs() {
        ArchRule rule = noClasses()
                .that().resideInAPackage("..service.impl..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "org.springframework.ai..",
                        "org.springframework.kafka..",
                        "com.github.benmanes.caffeine..",
                        "org.springframework.web.client..")
                .because("les bibliothèques d'infrastructure sont confinées dans leurs adaptateurs");

        rule.check(classes);
    }

    @Test
    @DisplayName("Spring AI n'est utilisé que dans dal-ai")
    void springAiOnlyInDalAi() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..dal.ai..")
                .should().dependOnClassesThat().resideInAPackage("org.springframework.ai..")
                .because("Spring AI est confiné à l'adaptateur dal-ai");

        rule.check(classes);
    }

    @Test
    @DisplayName("Kafka n'est utilisé que dans dal-messaging et ws-messaging")
    void kafkaOnlyInMessaging() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..dal.messaging..")
                .and().resideOutsideOfPackage("..ws.messaging..")
                .should().dependOnClassesThat().resideInAPackage("org.springframework.kafka..")
                .because("Kafka est confiné aux adaptateurs de messagerie");

        rule.check(classes);
    }

    @Test
    @DisplayName("Caffeine n'est utilisé que dans dal-cache")
    void caffeineOnlyInDalCache() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..dal.cache..")
                .should().dependOnClassesThat().resideInAPackage("com.github.benmanes.caffeine..")
                .because("Caffeine est confiné à l'adaptateur dal-cache");

        rule.check(classes);
    }

    @Test
    @DisplayName("infra, service-api et dal-api ne dépendent d'aucune implémentation")
    void apiLayersShouldNotDependOnImplementations() {
        ArchRule rule = noClasses()
                .that().resideInAnyPackage("..infra..", "..service.api..", "..dal.api..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "..dal.jpa..",
                        "..dal.http..",
                        "..dal.ai..",
                        "..dal.cache..",
                        "..dal.pdf..",
                        "..dal.messaging..",
                        "..service.impl..",
                        "..ws..",
                        "..app..")
                .because("les couches API restent pures et indépendantes des implémentations");

        rule.check(classes);
    }

    @Test
    @DisplayName("Aucun package ne dépend de l'application (app)")
    void noPackageShouldDependOnApp() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..app..")
                .should().dependOnClassesThat().resideInAPackage("..app..")
                .because("l'assemblage est au sommet de la dépendance");

        rule.check(classes);
    }

    @Test
    @DisplayName("gRPC n'est utilisé que dans service-grpc-cli et ws-grpc")
    void grpcOnlyInGrpcModules() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..service.grpc.cli..")
                .and().resideOutsideOfPackage("..ws.grpc..")
                // Stubs générés par protoc pour ws-grpc : ils portent io.grpc
                // par nature, ce n'est pas du code écrit à la main.
                .and().resideOutsideOfPackage("net.devguard.analysis.v1..")
                .should().dependOnClassesThat().resideInAPackage("io.grpc..")
                .because("gRPC est confiné aux modules service-grpc-cli et ws-grpc");

        rule.check(classes);
    }

    @Test
    @DisplayName("service-grpc-cli n'est référencé que par app")
    void grpcClientOnlyUsedByApp() {
        ArchRule rule = noClasses()
                .that().resideOutsideOfPackage("..app..")
                .and().resideOutsideOfPackage("..service.grpc.cli..")
                .should().dependOnClassesThat().resideInAPackage("..service.grpc.cli..")
                .because("le client gRPC n'est câblé que par l'assemblage");

        rule.check(classes);
    }
}
