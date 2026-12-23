package net.devguard.analysis.dal.pdf;

import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import net.devguard.analysis.dal.api.ReportRenderer;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Rendu du rapport en PDF — thème « Cyberpunk HUD » aligné sur l'interface web
 * (fond sombre, accents néon, tuiles KPI, barre de sévérité, blocs IA cyan).
 */
@Component
public class OpenPdfReportRenderer implements ReportRenderer {

    /* ------------------------------------------------------------------ */
    /* Palette (tokens de l'interface web)                                 */
    /* ------------------------------------------------------------------ */

    private static final Color BG = new Color(5, 7, 10);
    private static final Color SURFACE = new Color(12, 18, 26);
    private static final Color SURFACE_2 = new Color(16, 24, 35);
    private static final Color SURFACE_3 = new Color(10, 16, 23);
    private static final Color BORDER = new Color(28, 39, 51);
    private static final Color BORDER_DIM = new Color(46, 63, 81);

    private static final Color TEXT = new Color(230, 237, 243);
    private static final Color TEXT_SECONDARY = new Color(163, 177, 194);
    private static final Color TEXT_MUTED = new Color(133, 147, 166);

    private static final Color PRIMARY = new Color(0, 255, 65);
    private static final Color PRIMARY_DIM = new Color(0, 140, 45);
    private static final Color PRIMARY_SOFT = new Color(125, 255, 159);
    private static final Color PRIMARY_ON = new Color(4, 20, 10);
    private static final Color AI = new Color(34, 211, 238);
    private static final Color AI_DIM = new Color(22, 140, 160);
    private static final Color AI_BG = new Color(13, 31, 41);
    private static final Color AI_TEXT = new Color(219, 231, 241);
    private static final Color AI_LABEL_BG = new Color(4, 33, 42);

    private static final Color DANGER = new Color(239, 68, 68);
    private static final Color DANGER_DIM = new Color(150, 45, 45);
    private static final Color DANGER_BG = new Color(30, 12, 14);
    private static final Color DANGER_TEXT = new Color(255, 154, 164);

    private static final Color WARNING_DIM = new Color(160, 100, 20);
    private static final Color WARNING_BG = new Color(36, 32, 26);
    private static final Color WARNING_TEXT = new Color(255, 217, 168);

    private static final Color OK_BG = new Color(11, 46, 31);
    private static final Color OK_TEXT = new Color(125, 255, 159);

    private static final List<String> SEVERITY_ORDER =
            List.of("CRITICAL", "HIGH", "MEDIUM", "LOW");

    private static final Map<String, Color> SEV_COLOR = Map.of(
            "CRITICAL", new Color(239, 68, 68),
            "HIGH", new Color(255, 159, 28),
            "MEDIUM", new Color(255, 214, 10),
            "LOW", new Color(56, 189, 248));

    private static final Map<String, Color> SEV_LEGEND_FG = Map.of(
            "CRITICAL", new Color(255, 154, 164),
            "HIGH", new Color(255, 196, 138),
            "MEDIUM", new Color(255, 232, 138),
            "LOW", new Color(165, 221, 255));

    private static final Map<String, String> STATUS_LABEL = Map.of(
            "PENDING", "EN ATTENTE",
            "IN_PROGRESS", "EN COURS",
            "COMPLETED", "TERMINÉ",
            "PARTIAL", "PARTIEL",
            "FAILED", "ÉCHEC");

    private static final Map<String, Color[]> STATUS_BADGE = Map.of(
            "COMPLETED", new Color[]{new Color(10, 32, 18), PRIMARY_DIM, PRIMARY_SOFT},
            "PARTIAL", new Color[]{new Color(34, 26, 10), new Color(170, 110, 20), WARNING_TEXT},
            "FAILED", new Color[]{DANGER_BG, DANGER_DIM, DANGER_TEXT},
            "IN_PROGRESS", new Color[]{new Color(8, 28, 34), AI_DIM, new Color(159, 236, 255)},
            "PENDING", new Color[]{new Color(8, 28, 34), AI_DIM, new Color(159, 236, 255)});

    /* ------------------------------------------------------------------ */
    /* Polices                                                             */
    /* ------------------------------------------------------------------ */

    private static Font f(int style, float size, Color color) {
        return FontFactory.getFont(FontFactory.HELVETICA, size, style, color);
    }

    private static Font fm(int style, float size, Color color) {
        return FontFactory.getFont(FontFactory.COURIER, size, style, color);
    }

    private static final Font F_TITLE = f(Font.BOLD, 15, TEXT);
    private static final Font F_SUB = f(Font.NORMAL, 7.5f, TEXT_MUTED);
    private static final Font F_KICK = f(Font.BOLD, 6.5f, TEXT_MUTED);
    private static final Font F_KICK_GREEN = f(Font.BOLD, 7, PRIMARY_SOFT);
    private static final Font F_LABEL = f(Font.BOLD, 6.5f, TEXT_MUTED);
    private static final Font F_VALUE = f(Font.NORMAL, 8.5f, TEXT);
    private static final Font F_VALUE_SM = f(Font.NORMAL, 7.5f, TEXT);
    private static final Font F_BODY = f(Font.NORMAL, 8.5f, TEXT_SECONDARY);
    private static final Font F_CVE = fm(Font.BOLD, 11.5f, TEXT);
    private static final Font F_IDX = fm(Font.BOLD, 7.5f, TEXT_MUTED);
    private static final Font F_CHIP = f(Font.BOLD, 7, BG);
    private static final Font F_CHIP_SM = f(Font.BOLD, 6.5f, BG);
    private static final Font F_MONO = fm(Font.NORMAL, 7.5f, new Color(207, 224, 240));
    private static final Font F_KPI = f(Font.BOLD, 16, TEXT);
    private static final Font F_KPI_SM = f(Font.BOLD, 10, TEXT_MUTED);
    private static final Font F_AI_KICK = f(Font.BOLD, 6.5f, AI);
    private static final Font F_AI_LABEL = f(Font.BOLD, 6.5f, AI);
    private static final Font F_AI_TEXT = f(Font.NORMAL, 8.5f, AI_TEXT);
    private static final Font F_WARN = f(Font.NORMAL, 7.5f, WARNING_TEXT);
    private static final Font F_SRC = f(Font.NORMAL, 6.5f, new Color(159, 180, 201));
    private static final Font F_FOOT = f(Font.NORMAL, 6.5f, TEXT_MUTED);
    private static final Font F_LEGEND = f(Font.BOLD, 7, TEXT);
    private static final Font F_LEGEND_SM = f(Font.NORMAL, 6.5f, TEXT_MUTED);
    private static final Font F_NOTE = f(Font.NORMAL, 7.5f, TEXT_MUTED);
    private static final Font F_EMPTY = f(Font.NORMAL, 9, TEXT_MUTED);
    private static final Font F_ERR = f(Font.NORMAL, 8, DANGER_TEXT);
    private static final Font F_ERR_B = f(Font.BOLD, 8, DANGER_TEXT);
    private static final Font F_TINY = f(Font.NORMAL, 1, BG);

    private static final float MARGIN_LR = 40f;
    private static final float MARGIN_TOP = 54f;
    private static final float MARGIN_BOTTOM = 46f;

    /* ------------------------------------------------------------------ */
    /* Rendu                                                               */
    /* ------------------------------------------------------------------ */

    @Override
    public byte[] render(ReportContent content) {
        // Cahier des charges 9 : contenu issu du scanner, du LLM ou de NVD
        // traite comme non fiable -> nettoyage avant rendu.
        content = sanitizeContent(content);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, MARGIN_LR, MARGIN_LR, MARGIN_TOP, MARGIN_BOTTOM);
            PdfWriter writer = PdfWriter.getInstance(document, out);
            writer.setPageEvent(new HudPageEvent());
            document.open();

            document.addTitle("DevGuard — Rapport d'analyse " + content.scanId());
            document.addAuthor("DevGuard");
            document.addSubject("Rapport de vulnérabilités — " + content.scanId());

            addHeader(document, content);
            addMetaPanel(document, content);

            if (content.errorMessage() != null && !content.errorMessage().isBlank()) {
                addErrorLine(document, content.errorMessage());
            }

            addKpiRow(document, content);
            addSeverityBarAndLegend(document, content);
            addSectionHead(document, content);

            List<VulnerabilityRow> rows = content.vulnerabilities();
            if (rows.isEmpty()) {
                addEmptyState(document);
            } else {
                for (int i = 0; i < rows.size(); i++) {
                    addVulnerabilityCard(document, rows.get(i), i + 1);
                }
            }

            addNotes(document, content);

            document.close();
            return out.toByteArray();
        } catch (DocumentException | java.io.IOException e) {
            throw new IllegalStateException("Erreur de generation PDF", e);
        }
    }

    /* ------------------------------------------------------------------ */
    /* En-tête                                                             */
    /* ------------------------------------------------------------------ */

    private void addHeader(Document document, ReportContent content) throws DocumentException {
        PdfPTable header = new PdfPTable(new float[]{7, 58, 35});
        header.setWidthPercentage(100f);

        PdfPCell logo = new PdfPCell();
        logo.setBorder(Rectangle.NO_BORDER);
        logo.setBackgroundColor(SURFACE_3);
        logo.setBorderColor(PRIMARY_DIM);
        logo.setBorderWidth(0.9f);
        logo.setHorizontalAlignment(Element.ALIGN_CENTER);
        logo.setVerticalAlignment(Element.ALIGN_MIDDLE);
        logo.setFixedHeight(30f);
        logo.setPadding(0);
        logo.addElement(new Paragraph("DG", f(Font.BOLD, 12, PRIMARY)));
        header.addCell(logo);

        PdfPCell brand = new PdfPCell();
        brand.setBorder(Rectangle.NO_BORDER);
        brand.setPaddingLeft(10);
        brand.setVerticalAlignment(Element.ALIGN_MIDDLE);
        brand.addElement(new Paragraph("DEVGUARD", F_TITLE));
        Paragraph sub = new Paragraph("analyse de vulnérabilités Docker", F_SUB);
        sub.setSpacingBefore(1);
        brand.addElement(sub);
        header.addCell(brand);

        PdfPCell badge = new PdfPCell();
        badge.setBorder(Rectangle.NO_BORDER);
        badge.setHorizontalAlignment(Element.ALIGN_RIGHT);
        badge.setVerticalAlignment(Element.ALIGN_MIDDLE);
        badge.setPadding(0);
        badge.addElement(statusBadge(content.status()));
        header.addCell(badge);

        document.add(header);

        document.add(divider(PRIMARY_DIM, 1.4f, 8f));
    }

    private PdfPTable statusBadge(String status) {
        Color[] colors = STATUS_BADGE.getOrDefault(status, STATUS_BADGE.get("PENDING"));
        String label = STATUS_LABEL.getOrDefault(status, status);

        PdfPTable table = new PdfPTable(1);
        table.setTotalWidth(82f);
        table.setLockedWidth(true);
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(colors[0]);
        cell.setBorderColor(colors[1]);
        cell.setBorderWidth(0.7f);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPadding(4);
        cell.setPaddingLeft(10);
        cell.setPaddingRight(10);
        cell.addElement(new Paragraph(label, f(Font.BOLD, 7.5f, colors[2])));
        table.addCell(cell);
        return table;
    }

    private PdfPTable divider(Color color, float height, float spacingBefore) {
        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100f);
        table.setSpacingBefore(spacingBefore);
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(color);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setFixedHeight(height);
        cell.setPadding(0);
        table.addCell(cell);
        return table;
    }

    /* ------------------------------------------------------------------ */
    /* Panneau méta                                                        */
    /* ------------------------------------------------------------------ */

    private void addMetaPanel(Document document, ReportContent content) throws DocumentException {
        PdfPTable panel = new PdfPTable(new float[]{20, 22, 18, 24, 16});
        panel.setWidthPercentage(100f);
        panel.setSpacingBefore(10);

        addMetaCell(panel, "Scan ID", content.scanId());
        addMetaCell(panel, "Image", nvl(content.image()));
        addMetaCell(panel, "Scanner", nvl(content.scannerVersion()));
        addMetaCell(panel, "Date du scan", nvl(content.scanDate()));
        addMetaCell(panel, "Généré le", prettifyInstant(content.generatedAt()));

        document.add(panel);
    }

    private void addMetaCell(PdfPTable panel, String label, String value) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(SURFACE);
        cell.setBorderColor(BORDER);
        cell.setBorderWidth(0.5f);
        cell.setPadding(7);
        cell.setVerticalAlignment(Element.ALIGN_TOP);
        cell.addElement(new Paragraph(label.toUpperCase(), F_LABEL));
        Paragraph p = new Paragraph(value, F_VALUE);
        p.setSpacingBefore(3);
        cell.addElement(p);
        panel.addCell(cell);
    }

    private void addErrorLine(Document document, String message) throws DocumentException {
        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100f);
        table.setSpacingBefore(6);
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(DANGER_BG);
        cell.setBorderColor(DANGER_DIM);
        cell.setBorderWidth(0.7f);
        cell.setPadding(7);
        Paragraph p = new Paragraph();
        p.add(new Chunk("ERREUR — ", F_ERR_B));
        p.add(new Chunk(message, F_ERR));
        cell.addElement(p);
        table.addCell(cell);
        document.add(table);
    }

    /* ------------------------------------------------------------------ */
    /* KPI + barre de sévérité                                             */
    /* ------------------------------------------------------------------ */

    private void addKpiRow(Document document, ReportContent content) throws DocumentException {
        Map<String, Integer> counts = countBySeverity(content.vulnerabilities());
        int total = content.vulnerabilities().size();
        int aiCount = (int) content.vulnerabilities().stream().filter(VulnerabilityRow::aiGenerated).count();
        int fixCount = (int) content.vulnerabilities().stream()
                .filter(v -> v.fixedVersion() != null && !v.fixedVersion().isBlank())
                .count();

        int columns = 3 + SEVERITY_ORDER.stream().mapToInt(s -> counts.getOrDefault(s, 0) > 0 ? 1 : 0).sum();
        PdfPTable table = new PdfPTable(columns);
        table.setWidthPercentage(100f);
        table.setSpacingBefore(10);

        addKpiCell(table, String.valueOf(total), "Vulnérabilités", TEXT);
        Paragraph aiValue = new Paragraph();
        aiValue.add(new Chunk(String.valueOf(aiCount), f(Font.BOLD, 16, AI)));
        aiValue.add(new Chunk("/" + total, F_KPI_SM));
        addKpiCell(table, aiValue, "Analyse IA · " + (total == 0 ? 0 : Math.round(aiCount * 100.0 / total)) + "%");
        addKpiCell(table, String.valueOf(fixCount), "Correctifs dispo.", PRIMARY_SOFT);

        for (String sev : SEVERITY_ORDER) {
            int c = counts.getOrDefault(sev, 0);
            if (c > 0) {
                addKpiCell(table, String.valueOf(c), sev, legendFg(sev));
            }
        }

        document.add(table);
    }

    private void addKpiCell(PdfPTable table, String value, String label, Color valueColor) {
        addKpiCell(table, new Paragraph(value, f(Font.BOLD, 16, valueColor)), label);
    }

    private void addKpiCell(PdfPTable table, Paragraph value, String label) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(SURFACE_2);
        cell.setBorderColor(BORDER);
        cell.setBorderWidth(0.5f);
        cell.setPadding(8);
        cell.setVerticalAlignment(Element.ALIGN_TOP);
        value.setSpacingAfter(2);
        cell.addElement(value);
        cell.addElement(new Paragraph(label.toUpperCase(), F_LABEL));
        table.addCell(cell);
    }

    private void addSeverityBarAndLegend(Document document, ReportContent content)
            throws DocumentException {
        Map<String, Integer> counts = countBySeverity(content.vulnerabilities());
        int total = content.vulnerabilities().size();
        if (total == 0) {
            return;
        }

        List<String> present = SEVERITY_ORDER.stream().filter(s -> counts.getOrDefault(s, 0) > 0).toList();
        float[] widths = new float[present.size()];
        for (int i = 0; i < present.size(); i++) {
            widths[i] = counts.get(present.get(i));
        }
        PdfPTable bar = new PdfPTable(widths);
        bar.setWidthPercentage(100f);
        bar.setSpacingBefore(10);
        bar.setSpacingAfter(5);
        for (String sev : present) {
            PdfPCell cell = new PdfPCell();
            cell.setBackgroundColor(color(sev));
            cell.setBorder(Rectangle.NO_BORDER);
            cell.setFixedHeight(13f);
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            cell.setPadding(0);
            Paragraph count = new Paragraph(String.valueOf(counts.get(sev)), F_CHIP_SM);
            count.setAlignment(Element.ALIGN_CENTER);
            cell.addElement(count);
            bar.addCell(cell);
        }
        document.add(bar);

        // Légende : carré de couleur + libellé (jamais la couleur seule)
        float[] legendWidths = new float[present.size() * 3];
        for (int i = 0; i < present.size(); i++) {
            legendWidths[i * 3] = 8;
            legendWidths[i * 3 + 1] = 52;
            legendWidths[i * 3 + 2] = 12;
        }
        PdfPTable legend = new PdfPTable(legendWidths);
        legend.setWidthPercentage(100f);
        legend.setSpacingAfter(4);
        for (String sev : present) {
            PdfPCell sq = new PdfPCell();
            sq.setBackgroundColor(color(sev));
            sq.setBorder(Rectangle.NO_BORDER);
            sq.setFixedHeight(8f);
            sq.setPadding(0);
            legend.addCell(sq);

            PdfPCell label = new PdfPCell();
            label.setBorder(Rectangle.NO_BORDER);
            label.setPadding(0);
            label.setPaddingLeft(4);
            label.setVerticalAlignment(Element.ALIGN_MIDDLE);
            int c = counts.get(sev);
            label.addElement(new Paragraph(
                    sev + "  " + c + " · " + Math.round(c * 100.0 / total) + "%",
                    f(Font.BOLD, 7, legendFg(sev))));
            legend.addCell(label);

            PdfPCell gap = new PdfPCell();
            gap.setBorder(Rectangle.NO_BORDER);
            gap.setPadding(0);
            legend.addCell(gap);
        }
        document.add(legend);

        document.add(divider(BORDER, 1f, 6));
    }

    private void addSectionHead(Document document, ReportContent content) throws DocumentException {
        PdfPTable table = new PdfPTable(new float[]{45, 55});
        table.setWidthPercentage(100f);
        table.setSpacingBefore(8);
        table.setSpacingAfter(2);

        PdfPCell left = new PdfPCell();
        left.setBorder(Rectangle.NO_BORDER);
        left.setPadding(0);
        left.addElement(new Paragraph(
                "DÉTAIL DES VULNÉRABILITÉS (" + content.vulnerabilities().size() + ")",
                F_KICK_GREEN));
        table.addCell(left);

        PdfPCell right = new PdfPCell();
        right.setBorder(Rectangle.NO_BORDER);
        right.setPadding(0);
        right.setHorizontalAlignment(Element.ALIGN_RIGHT);
        Paragraph legend = new Paragraph();
        legend.setAlignment(Element.ALIGN_RIGHT);
        legend.add(new Chunk("DONNÉES DU SCANNER", F_LEGEND_SM));
        legend.add(new Chunk("   ·   ", F_LEGEND_SM));
        legend.add(new Chunk("INTERPRÉTATION IA (GÉNÉRÉE)", f(Font.BOLD, 6.5f, AI)));
        right.addElement(legend);
        table.addCell(right);

        document.add(table);
    }

    private void addEmptyState(Document document) throws DocumentException {
        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100f);
        table.setSpacingBefore(8);
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(SURFACE);
        cell.setBorderColor(BORDER_DIM);
        cell.setBorderWidth(0.6f);
        cell.setPadding(14);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        Paragraph p = new Paragraph("Aucune vulnérabilité détectée pour ce scan.", F_EMPTY);
        p.setAlignment(Element.ALIGN_CENTER);
        cell.addElement(p);
        table.addCell(cell);
        document.add(table);
    }

    /* ------------------------------------------------------------------ */
    /* Carte de vulnérabilité                                              */
    /* ------------------------------------------------------------------ */

    private void addVulnerabilityCard(Document document, VulnerabilityRow row, int index)
            throws DocumentException {
        Color sevColor = color(row.severity());

        PdfPTable card = new PdfPTable(new float[]{1.6f, 98.4f});
        card.setWidthPercentage(100f);
        card.setSpacingBefore(6);
        card.setKeepTogether(true);

        PdfPCell rail = new PdfPCell();
        rail.setBackgroundColor(sevColor);
        rail.setBorder(Rectangle.NO_BORDER);
        rail.setPadding(0);
        rail.setMinimumHeight(12f);
        rail.setVerticalAlignment(Element.ALIGN_TOP);
        card.addCell(rail);

        PdfPCell body = new PdfPCell();
        body.setBackgroundColor(SURFACE);
        body.setBorderColor(BORDER);
        body.setBorderWidth(0.6f);
        body.setPadding(9);
        body.setVerticalAlignment(Element.ALIGN_TOP);

        body.addElement(cardHead(row, index));

        if (row.packageName() != null && !row.packageName().isBlank()) {
            body.addElement(space(5));
            body.addElement(packageRow(row));
        }

        if (row.scannerDescription() != null && !row.scannerDescription().isBlank()) {
            body.addElement(space(7));
            body.addElement(new Paragraph("SCANNER", F_KICK));
            Paragraph desc = new Paragraph(row.scannerDescription(), F_BODY);
            desc.setSpacingBefore(3);
            body.addElement(desc);
        }

        if (row.aiGenerated()) {
            body.addElement(space(8));
            body.addElement(aiBlock(row));
        } else {
            body.addElement(space(8));
            body.addElement(missingAiBlock());
        }

        card.addCell(body);
        document.add(card);
    }

    private PdfPTable cardHead(VulnerabilityRow row, int index) {
        PdfPTable head = new PdfPTable(new float[]{7, 18, 75});
        head.setWidthPercentage(100f);

        PdfPCell idx = new PdfPCell();
        idx.setBorder(Rectangle.NO_BORDER);
        idx.setPadding(0);
        idx.setVerticalAlignment(Element.ALIGN_MIDDLE);
        idx.addElement(new Paragraph(String.format("#%02d", index), F_IDX));
        head.addCell(idx);

        PdfPCell chip = new PdfPCell();
        chip.setBackgroundColor(color(row.severity()));
        chip.setBorder(Rectangle.NO_BORDER);
        chip.setHorizontalAlignment(Element.ALIGN_CENTER);
        chip.setVerticalAlignment(Element.ALIGN_MIDDLE);
        chip.setPadding(3.5f);
        Paragraph sevLabel = new Paragraph(row.severity(), F_CHIP);
        sevLabel.setAlignment(Element.ALIGN_CENTER);
        chip.addElement(sevLabel);
        head.addCell(chip);

        PdfPCell cve = new PdfPCell();
        cve.setBorder(Rectangle.NO_BORDER);
        cve.setPadding(0);
        cve.setPaddingLeft(8);
        cve.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cve.addElement(new Paragraph(row.cveId(), F_CVE));
        head.addCell(cve);

        return head;
    }

    private PdfPTable packageRow(VulnerabilityRow row) {
        PdfPTable table = new PdfPTable(new float[]{20, 14, 26, 40});
        table.setWidthPercentage(100f);

        PdfPCell pkg = new PdfPCell();
        pkg.setBackgroundColor(SURFACE_3);
        pkg.setBorderColor(BORDER);
        pkg.setBorderWidth(0.5f);
        pkg.setHorizontalAlignment(Element.ALIGN_CENTER);
        pkg.setVerticalAlignment(Element.ALIGN_MIDDLE);
        pkg.setPadding(3);
        Paragraph pkgLabel = new Paragraph(row.packageName(), F_MONO);
        pkgLabel.setAlignment(Element.ALIGN_CENTER);
        pkg.addElement(pkgLabel);
        table.addCell(pkg);

        PdfPCell ver = new PdfPCell();
        ver.setBorder(Rectangle.NO_BORDER);
        ver.setPadding(0);
        ver.setPaddingLeft(6);
        ver.setVerticalAlignment(Element.ALIGN_MIDDLE);
        if (row.installedVersion() != null) {
            ver.addElement(new Paragraph(row.installedVersion(), F_VALUE_SM));
        }
        table.addCell(ver);

        PdfPCell fix = new PdfPCell();
        if (row.fixedVersion() != null && !row.fixedVersion().isBlank()) {
            fix.setBackgroundColor(OK_BG);
            fix.setBorderColor(PRIMARY_DIM);
            fix.setBorderWidth(0.5f);
            fix.setHorizontalAlignment(Element.ALIGN_LEFT);
            fix.setVerticalAlignment(Element.ALIGN_MIDDLE);
            fix.setPadding(3);
            fix.setPaddingLeft(7);
            fix.addElement(new Paragraph("correctif " + row.fixedVersion(), f(Font.BOLD, 7, OK_TEXT)));
        } else {
            fix.setBorder(Rectangle.NO_BORDER);
            fix.setPadding(0);
        }
        table.addCell(fix);

        PdfPCell filler = new PdfPCell();
        filler.setBorder(Rectangle.NO_BORDER);
        filler.setPadding(0);
        table.addCell(filler);

        return table;
    }

    private PdfPTable aiBlock(VulnerabilityRow row) {
        PdfPTable wrap = new PdfPTable(new float[]{1.6f, 98.4f});
        wrap.setWidthPercentage(100f);

        PdfPCell rail = new PdfPCell();
        rail.setBackgroundColor(AI);
        rail.setBorder(Rectangle.NO_BORDER);
        rail.setPadding(0);
        rail.setMinimumHeight(8f);
        rail.setVerticalAlignment(Element.ALIGN_TOP);
        wrap.addCell(rail);

        PdfPCell body = new PdfPCell();
        body.setBackgroundColor(AI_BG);
        body.setBorderColor(AI_DIM);
        body.setBorderWidth(0.6f);
        body.setPadding(8);
        body.setVerticalAlignment(Element.ALIGN_TOP);

        // En-tête : badge [IA] + kicker
        PdfPTable head = new PdfPTable(new float[]{7, 93});
        head.setWidthPercentage(100f);
        PdfPCell badge = new PdfPCell();
        badge.setBackgroundColor(AI);
        badge.setBorder(Rectangle.NO_BORDER);
        badge.setHorizontalAlignment(Element.ALIGN_CENTER);
        badge.setVerticalAlignment(Element.ALIGN_MIDDLE);
        badge.setPadding(2.5f);
        Paragraph badgeLabel = new Paragraph("[IA]", F_CHIP_SM);
        badgeLabel.setAlignment(Element.ALIGN_CENTER);
        badge.addElement(badgeLabel);
        head.addCell(badge);
        PdfPCell kick = new PdfPCell();
        kick.setBorder(Rectangle.NO_BORDER);
        kick.setPadding(0);
        kick.setPaddingLeft(7);
        kick.setVerticalAlignment(Element.ALIGN_MIDDLE);
        kick.addElement(new Paragraph("INTERPRÉTATION GÉNÉRÉE", F_AI_KICK));
        head.addCell(kick);
        body.addElement(head);
        body.addElement(space(5));

        if (row.explanation() != null && !row.explanation().isBlank()) {
            addAiRow(body, "Explication", row.explanation());
        }
        if (row.impact() != null && !row.impact().isBlank()) {
            addAiRow(body, "Impact", row.impact());
        }
        if (row.recommendation() != null && !row.recommendation().isBlank()) {
            addAiRow(body, "Recommandation", row.recommendation());
        }

        if (!row.contextSufficient()) {
            body.addElement(space(5));
            PdfPTable warn = new PdfPTable(1);
            warn.setWidthPercentage(100f);
            PdfPCell warnCell = new PdfPCell();
            warnCell.setBackgroundColor(WARNING_BG);
            warnCell.setBorderColor(WARNING_DIM);
            warnCell.setBorderWidth(0.6f);
            warnCell.setPadding(5);
            warnCell.addElement(new Paragraph(
                    "Contexte insuffisant pour une analyse complète.", F_WARN));
            warn.addCell(warnCell);
            body.addElement(warn);
        }

        if (row.sources() != null && !row.sources().isEmpty()) {
            body.addElement(space(7));
            body.addElement(new Paragraph("SOURCES", F_KICK));
            body.addElement(space(3));
            body.addElement(sourcesTable(row.sources()));
        }

        wrap.addCell(body);
        return wrap;
    }

    private void addAiRow(PdfPCell body, String label, String text) {
        PdfPTable table = new PdfPTable(new float[]{22, 78});
        table.setWidthPercentage(100f);

        PdfPCell labelCell = new PdfPCell();
        labelCell.setBorder(Rectangle.NO_BORDER);
        labelCell.setPadding(0);
        labelCell.setPaddingTop(2);
        labelCell.setVerticalAlignment(Element.ALIGN_TOP);
        labelCell.addElement(new Paragraph(label.toUpperCase(), F_AI_LABEL));
        table.addCell(labelCell);

        PdfPCell textCell = new PdfPCell();
        textCell.setBorder(Rectangle.NO_BORDER);
        textCell.setPadding(0);
        textCell.setPaddingTop(2);
        textCell.setVerticalAlignment(Element.ALIGN_TOP);
        textCell.addElement(new Paragraph(text, F_AI_TEXT));
        table.addCell(textCell);

        body.addElement(table);
        body.addElement(space(3));
    }

    private PdfPTable sourcesTable(List<String> sources) {
        PdfPTable table = new PdfPTable(new float[]{1, 1, 1});
        table.setWidthPercentage(100f);
        int i = 0;
        for (String src : sources) {
            PdfPCell chip = new PdfPCell();
            chip.setBackgroundColor(SURFACE_3);
            chip.setBorderColor(BORDER);
            chip.setBorderWidth(0.5f);
            chip.setPadding(3);
            chip.setPaddingLeft(6);
            chip.setPaddingRight(6);
            chip.addElement(new Paragraph(src, F_SRC));
            table.addCell(chip);
            i++;
        }
        while (i % 3 != 0) {
            PdfPCell filler = new PdfPCell();
            filler.setBorder(Rectangle.NO_BORDER);
            filler.setPadding(0);
            table.addCell(filler);
            i++;
        }
        return table;
    }

    private PdfPTable missingAiBlock() {
        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100f);
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(SURFACE_3);
        cell.setBorderColor(BORDER_DIM);
        cell.setBorderWidth(0.6f);
        cell.setPadding(7);
        Paragraph p = new Paragraph();
        p.add(new Chunk("[IA] ", f(Font.BOLD, 8, TEXT_MUTED)));
        p.add(new Chunk("Analyse IA indisponible pour cette vulnérabilité.",
                f(Font.ITALIC, 8, TEXT_MUTED)));
        cell.addElement(p);
        table.addCell(cell);
        return table;
    }

    /* ------------------------------------------------------------------ */
    /* Notes + pied de page                                                */
    /* ------------------------------------------------------------------ */

    private void addNotes(Document document, ReportContent content) throws DocumentException {
        if (content.footerNotes() == null || content.footerNotes().isEmpty()) {
            return;
        }
        document.add(space(10));
        document.add(divider(BORDER, 1f, 0));
        document.add(space(6));
        document.add(new Paragraph("NOTES", F_KICK_GREEN));
        document.add(space(3));
        for (String note : content.footerNotes()) {
            document.add(new Paragraph(note, F_NOTE));
        }
    }

    private Paragraph space(float after) {
        Paragraph p = new Paragraph(" ", F_TINY);
        p.setSpacingAfter(after);
        return p;
    }

    /* ------------------------------------------------------------------ */
    /* Utilitaires                                                         */
    /* ------------------------------------------------------------------ */

    private static Map<String, Integer> countBySeverity(List<VulnerabilityRow> rows) {
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (VulnerabilityRow row : rows) {
            if (SEV_COLOR.containsKey(row.severity())) {
                counts.merge(row.severity(), 1, Integer::sum);
            }
        }
        return counts;
    }

    private static Color color(String severity) {
        return SEV_COLOR.getOrDefault(severity, TEXT_MUTED);
    }

    private static Color legendFg(String severity) {
        return SEV_LEGEND_FG.getOrDefault(severity, TEXT_SECONDARY);
    }

    private String nvl(String value) {
        return value != null && !value.isBlank() ? value : "N/A";
    }

    /* ------------------------------------------------------------------ */
    /* Nettoyage du texte (cahier des charges 9 : contenu non fiable)       */
    /* ------------------------------------------------------------------ */

    private static ReportContent sanitizeContent(ReportContent c) {
        return new ReportContent(
                text(c.scanId()), text(c.image()), text(c.scannerVersion()), text(c.scanDate()),
                text(c.generatedAt()), text(c.status()), text(c.errorMessage()),
                c.vulnerabilities().stream().map(OpenPdfReportRenderer::sanitizeRow).toList(),
                c.footerNotes().stream().map(OpenPdfReportRenderer::text).toList());
    }

    private static VulnerabilityRow sanitizeRow(VulnerabilityRow r) {
        return new VulnerabilityRow(
                text(r.cveId()), text(r.packageName()), text(r.installedVersion()),
                text(r.fixedVersion()), text(r.severity()), text(r.scannerDescription()),
                text(r.explanation()), text(r.impact()), text(r.recommendation()),
                r.sources().stream().map(OpenPdfReportRenderer::text).toList(),
                r.aiGenerated(), r.contextSufficient());
    }

    /**
     * Retire ce qui peut fausser le rendu ou l'encodage du PDF : caractères
     * de contrôle (NUL, ESC, 0x7F…) sauf tabulation et retour à la ligne,
     * et substituts Unicode orphelins. Les caractères réservés du PDF
     * eux-mêmes ({@code ( ) \ }) sont échappés par OpenPDF à l'écriture.
     */
    private static String text(String value) {
        if (value == null || value.isEmpty()) {
            return value;
        }
        StringBuilder out = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            if (Character.isHighSurrogate(c) && i + 1 < value.length()
                    && Character.isLowSurrogate(value.charAt(i + 1))) {
                out.append(c).append(value.charAt(++i));
            } else if (Character.isSurrogate(c)) {
                // substitut orphelin : ignoré
            } else if (c == '\n' || c == '\t') {
                out.append(c);
            } else if (c < 0x20 || c == 0x7F) {
                // caractère de contrôle : ignoré
            } else {
                out.append(c);
            }
        }
        return out.toString();
    }

    private String prettifyInstant(String instant) {
        if (instant == null || instant.isBlank()) {
            return "N/A";
        }
        String s = instant.replace('T', ' ').replace("Z", "");
        return s.length() > 16 ? s.substring(0, 16) : s;
    }

    /* ------------------------------------------------------------------ */
    /* Fond + pied de page (événements de page)                            */
    /* ------------------------------------------------------------------ */

    private static class HudPageEvent extends PdfPageEventHelper {

        @Override
        public void onStartPage(PdfWriter writer, Document document) {
            PdfContentByte cb = writer.getDirectContent();
            Rectangle page = writer.getPageSize();
            cb.saveState();
            cb.setColorFill(BG);
            cb.rectangle(0, 0, page.getRight(), page.getTop());
            cb.fill();
            cb.setColorFill(PRIMARY);
            cb.rectangle(0, page.getTop() - 4f, page.getRight(), 4f);
            cb.fill();
            cb.restoreState();
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            PdfContentByte cb = writer.getDirectContent();
            Rectangle page = writer.getPageSize();
            float left = MARGIN_LR;
            float right = page.getRight() - MARGIN_LR;

            cb.saveState();
            cb.setColorFill(BORDER);
            cb.rectangle(left, 34f, right - left, 0.6f);
            cb.fill();
            cb.restoreState();

            ColumnText.showTextAligned(cb, Element.ALIGN_LEFT,
                    new Phrase(
                            "DevGuard — rapport généré automatiquement · les sections [IA] proviennent d'un modèle de langage",
                            F_FOOT),
                    left, 22f, 0);
            ColumnText.showTextAligned(cb, Element.ALIGN_RIGHT,
                    new Phrase("Page " + writer.getPageNumber(), F_FOOT),
                    right, 22f, 0);
        }
    }
}
