package net.devguard.analysis.dal.pdf;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import net.devguard.analysis.dal.api.ReportRenderer;
import net.devguard.analysis.dal.api.ReportRenderer.ReportContent;
import net.devguard.analysis.dal.api.ReportRenderer.VulnerabilityRow;
import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class OpenPdfReportRendererTest {

    private final OpenPdfReportRenderer renderer = new OpenPdfReportRenderer();

    @Test
    void rendersValidThemedPdf() throws Exception {
        byte[] pdf = renderer.render(fullSample());

        assertThat(pdf).isNotEmpty();
        assertThat(pdf.length).isGreaterThan(4_000);
        assertThat(new String(pdf, 0, 4)).isEqualTo("%PDF");

        Path out = Path.of("target", "sample-report.pdf");
        Files.createDirectories(out.getParent());
        Files.write(out, pdf);
    }

    @Test
    void rendersReportWithoutVulnerabilities() {
        ReportContent content = new ReportContent(
                "scan-vide", null, null, null, "2026-01-01T00:00:00Z",
                "COMPLETED", null, List.of(), List.of());

        byte[] pdf = renderer.render(content);

        assertThat(new String(pdf, 0, 4)).isEqualTo("%PDF");
    }

    @Test
    void rendersFailedReportWithErrorMessage() {
        ReportContent content = new ReportContent(
                "scan-err", "img", "clair 2.0", "2026-01-01", "2026-01-01T00:00:00Z",
                "FAILED", "Timeout LLM", List.of(), List.of());

        byte[] pdf = renderer.render(content);

        assertThat(new String(pdf, 0, 4)).isEqualTo("%PDF");
    }

    // ── §10.2 : vérification du contenu de base du PDF ──

    @Test
    void pdfCarriesDateImageScannerVersionAndCitedSources() throws Exception {
        byte[] pdf = renderer.render(fullSample());

        String text = extractText(pdf);

        // §IA-20 : date, image analysée, version du scanner, sources citées
        assertThat(text).contains("nginx:1.25.3-alpine");
        assertThat(text).contains("clair 2.13.0");
        assertThat(text).contains("2026-11-28");
        assertThat(text).contains("https://www.openssh.com/txt/release-9.8p1");
        // données du scanner et analyse IA distinctes
        assertThat(text).contains("CVE-2024-6387");
        assertThat(text).contains("openssh");
        assertThat(text).contains("DevGuard");
    }

    // ── §9 : contenu non fiable nettoyé avant rendu ──

    @Test
    void controlCharactersAreStrippedButTextIsKept() throws Exception {
        VulnerabilityRow dirty = new VulnerabilityRow(
                "CVE-2024-0001", "pkg", "1.0", null, "HIGH",
                "desc\u0000avec\u0007contrôles et\ttab", null, null, null,
                List.of(), false, false);
        ReportContent content = new ReportContent(
                "scan-x\u0000", "img\u0001", null, null, "2026-01-01T00:00:00Z",
                "COMPLETED", "erreur\u001b[31m", List.of(dirty), List.of());

        byte[] pdf = renderer.render(content);

        assertThat(new String(pdf, 0, 4)).isEqualTo("%PDF");
        String text = extractText(pdf);
        assertThat(text).contains("aveccontrôles");
        assertThat(text).doesNotContain("\u0000");
        assertThat(text).doesNotContain("\u0007");
    }

    private static String extractText(byte[] pdf) throws Exception {
        PdfReader reader = new PdfReader(pdf);
        PdfTextExtractor extractor = new PdfTextExtractor(reader);
        StringBuilder sb = new StringBuilder();
        for (int page = 1; page <= reader.getNumberOfPages(); page++) {
            sb.append(extractor.getTextFromPage(page)).append('\n');
        }
        return sb.toString();
    }

    private ReportContent fullSample() {
        VulnerabilityRow critical = new VulnerabilityRow(
                "CVE-2024-6387", "openssh", "1:8.4p1-5", "1:9.8p1-1", "CRITICAL",
                "Région d'allocation non sûre dans le serveur SSH (regreSSHion).",
                "Race condition permettant l'exécution de code à distance sans authentification.",
                "Prise de contrôle totale de l'hôte à distance.",
                "Mettre à jour openssh vers la version correctif indiquée.",
                List.of("https://www.openssh.com/txt/release-9.8p1", "CVE-2024-6387"),
                true, true);

        VulnerabilityRow uncertain = new VulnerabilityRow(
                "CVE-2024-3094", "xz-utils", "5.6.1-r0", "5.6.2-r0", "CRITICAL",
                "Code malveillant planté dans xz 5.6.0/5.6.1.",
                "Porte dérobée contournant l'authentification sshd.",
                null,
                null,
                List.of("https://www.openwall.com/lists/oss-security/2024/03/29/4"),
                true, false);

        VulnerabilityRow noAi = new VulnerabilityRow(
                "CVE-2022-0778", "openssl", "3.1.4-r0", "3.1.4-r1", "MEDIUM",
                "Boucle infinie dans BN_mod_sqrt().",
                null, null, null,
                List.of(), false, false);

        VulnerabilityRow low = new VulnerabilityRow(
                "CVE-2023-38545", "curl", "8.4.0-r0", null, "LOW",
                "Dépassement de tampon SOCKS5 dans le proxy tunnel.",
                "Un nom d'hôte géant provoque un débordement de mémoire.",
                "Crash du processus curl.",
                "Mettre à jour curl.",
                List.of("https://curl.se/docs/CVE-2023-38545.html"),
                true, true);

        return new ReportContent(
                "scan-001", "nginx:1.25.3-alpine", "clair 2.13.0",
                "2026-11-28T14:32:00Z", "2026-11-29T10:15:00Z",
                "COMPLETED", null,
                List.of(critical, uncertain, noAi, low),
                List.of("Rapport généré par DevGuard."));
    }
}
