package net.devguard.analysis.dal.pdf;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.HeaderFooter;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import net.devguard.analysis.dal.api.ReportRenderer;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;

@Component
public class OpenPdfReportRenderer implements ReportRenderer {

    @Override
    public byte[] render(ReportContent content) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Color.BLACK);
            Font h2Font = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.BLACK);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);
            Font smallFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);
            Font aiFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 10, new Color(0, 102, 153));

            document.open();

            document.add(new Paragraph("DevGuard - Rapport d'analyse de vulnerabilites", titleFont));
            document.add(new Paragraph("Scan : " + content.scanId(), normalFont));
            document.add(new Paragraph("Image : " + nvl(content.image()), normalFont));
            document.add(new Paragraph("Scanner : " + nvl(content.scannerVersion()), normalFont));
            document.add(new Paragraph("Date du scan : " + nvl(content.scanDate()), normalFont));
            document.add(new Paragraph("Statut : " + content.status(), normalFont));
            document.add(new Paragraph("Genere le : " + content.generatedAt(), normalFont));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Vulnerabilites detectees : " + content.vulnerabilities().size(), h2Font));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Donnees du scanner / Analyse generee par IA (Spring AI)", smallFont));
            document.add(new Paragraph(" "));

            for (ReportRenderer.VulnerabilityRow row : content.vulnerabilities()) {
                String heading = row.cveId()
                        + (row.packageName() != null ? " - " + row.packageName() : "")
                        + " [" + row.severity() + "]";
                document.add(new Paragraph(heading, h2Font));

                if (row.installedVersion() != null) {
                    document.add(new Paragraph("Version installee : " + row.installedVersion()
                            + (row.fixedVersion() != null ? " -> correctif : " + row.fixedVersion() : ""),
                            normalFont));
                }
                if (row.scannerDescription() != null && !row.scannerDescription().isBlank()) {
                    document.add(new Paragraph("Scanner : " + row.scannerDescription(), normalFont));
                }

                if (row.aiGenerated()) {
                    document.add(new Paragraph("[IA] Explication : "
                            + nvl(row.explanation()), aiFont));
                    if (row.impact() != null) {
                        document.add(new Paragraph("[IA] Impact : " + row.impact(), aiFont));
                    }
                    if (row.recommendation() != null) {
                        document.add(new Paragraph("[IA] Recommandation : " + row.recommendation(), aiFont));
                    }
                    if (!row.contextSufficient()) {
                        document.add(new Paragraph("[IA] Contexte insuffisant pour une analyse complete.", aiFont));
                    }
                    if (!row.sources().isEmpty()) {
                        document.add(new Paragraph("[IA] Sources : " + String.join(", ", row.sources()), smallFont));
                    }
                } else {
                    document.add(new Paragraph("[IA] Analyse IA indisponible pour cette vulnerabilite.", aiFont));
                }

                document.add(new Paragraph(" "));
            }

            if (content.footerNotes() != null && !content.footerNotes().isEmpty()) {
                document.add(new Paragraph("Notes", h2Font));
                for (String note : content.footerNotes()) {
                    document.add(new Paragraph(note, smallFont));
                }
            }

            document.setFooter(new HeaderFooter(new com.lowagie.text.Phrase(
                    "DevGuard - Rapport genere automatiquement. Les sections [IA] sont generees par un modele de langage.", smallFont), false));

            document.close();
            return out.toByteArray();
        } catch (DocumentException | java.io.IOException e) {
            throw new IllegalStateException("Erreur de generation PDF", e);
        }
    }

    private String nvl(String value) {
        return value != null ? value : "N/A";
    }
}
