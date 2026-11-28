package net.devguard.analysis.dal.ai;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CveChunkerTest {

    @Test
    @DisplayName("description courte → un seul chunk auto-porteur")
    void shortDescriptionSingleChunk() {
        List<CveChunker.Chunk> chunks = CveChunker.chunk(
                "CVE-2024-3094", "CRITICAL", "9.8", "CWE-781",
                "Malicious code in xz backdoored liblzma.", 1800);

        assertEquals(1, chunks.size());
        assertEquals("CVE-2024-3094", chunks.get(0).documentId());
        assertTrue(chunks.get(0).text().contains("CVE-2024-3094 | CRITICAL | CVSS 9.8 | CWE-781"));
        assertTrue(chunks.get(0).text().contains("Malicious code in xz"));
    }

    @Test
    @DisplayName("description longue → plusieurs chunks, chacun dans la limite maxChars")
    void longDescriptionIsSplit() {
        StringBuilder longText = new StringBuilder();
        for (int i = 0; i < 60; i++) {
            longText.append("Vulnerability number ").append(i)
                    .append(" allows remote attackers to cause a denial of service. ");
        }
        int maxChars = 400;
        List<CveChunker.Chunk> chunks = CveChunker.chunk(
                "CVE-2024-0001", "HIGH", "7.5", "CWE-400", longText.toString(), maxChars);

        assertTrue(chunks.size() > 1, "le texte long doit être découpé");
        for (CveChunker.Chunk chunk : chunks) {
            assertTrue(chunk.text().length() <= maxChars,
                    "chunk trop long : " + chunk.text().length());
            assertTrue(chunk.text().contains("CVE-2024-0001"),
                    "chaque chunk doit répéter le CVE");
        }
        assertEquals("CVE-2024-0001#1", chunks.get(0).documentId());
    }

    @Test
    @DisplayName("description absente → chunk minimal avec en-tête")
    void nullDescriptionStillProducesChunk() {
        List<CveChunker.Chunk> chunks = CveChunker.chunk(
                "CVE-1999-0001", "MEDIUM", "5.0", "CWE-20", null, 1800);

        assertEquals(1, chunks.size());
        assertTrue(chunks.get(0).text().contains("CVE-1999-0001"));
    }
}
