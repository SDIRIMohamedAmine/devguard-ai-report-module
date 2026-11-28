package net.devguard.analysis.dal.ai;

import java.util.ArrayList;
import java.util.List;

/**
 * Découpe une ligne du dataset CVE en chunks indexables.
 * Un CVE court tient en un chunk ; les descriptions longues sont
 * découpées sur les frontières de phrases, avec le métadonnées répétées
 * dans chaque fragment pour que le chunk reste auto-porteur.
 */
public final class CveChunker {

    public record Chunk(String documentId, String cveId, String text) {
    }

    private CveChunker() {
    }

    public static List<Chunk> chunk(String cveId, String severity, String cvss,
                                    String cwe, String description, int maxChars) {
        String header = cveId + " | " + severity + " | CVSS " + cvss + " | " + cwe;
        String desc = description == null ? "" : description.trim();
        int budget = Math.max(80, maxChars - header.length() - 40);
        List<String> parts = split(desc, budget);
        List<Chunk> chunks = new ArrayList<>(parts.size());
        for (int i = 0; i < parts.size(); i++) {
            String prefix = parts.size() == 1
                    ? "Description: "
                    : "Description (" + (i + 1) + "/" + parts.size() + "): ";
            String text = header + "\n" + prefix + parts.get(i);
            String documentId = parts.size() == 1 ? cveId : cveId + "#" + (i + 1);
            chunks.add(new Chunk(documentId, cveId, text));
        }
        return chunks;
    }

    static List<String> split(String text, int maxChars) {
        if (text == null || text.isEmpty()) {
            return List.of("");
        }
        List<String> parts = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        for (String sentence : text.split("(?<=[.!?])\\s+")) {
            String rest = sentence;
            while (rest.length() > maxChars) {
                if (current.length() > 0) {
                    parts.add(current.toString());
                    current.setLength(0);
                }
                int cut = rest.lastIndexOf(' ', maxChars);
                if (cut < maxChars / 2) {
                    cut = maxChars;
                }
                parts.add(rest.substring(0, cut));
                rest = rest.substring(cut).trim();
            }
            if (current.length() > 0 && current.length() + rest.length() + 1 > maxChars) {
                parts.add(current.toString());
                current.setLength(0);
            }
            if (current.length() > 0) {
                current.append(' ');
            }
            current.append(rest);
        }
        if (current.length() > 0) {
            parts.add(current.toString());
        }
        return parts.isEmpty() ? List.of("") : parts;
    }
}
