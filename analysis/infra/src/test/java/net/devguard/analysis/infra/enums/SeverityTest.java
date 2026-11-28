package net.devguard.analysis.infra.enums;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SeverityTest {

    @Test
    @DisplayName("fromString : valeurs valides en majuscules")
    void validUppercase() {
        assertEquals(Severity.CRITICAL, Severity.fromString("CRITICAL"));
        assertEquals(Severity.HIGH, Severity.fromString("HIGH"));
        assertEquals(Severity.MEDIUM, Severity.fromString("MEDIUM"));
        assertEquals(Severity.LOW, Severity.fromString("LOW"));
    }

    @Test
    @DisplayName("fromString : minuscules et espaces acceptés (normalisation)")
    void lowercaseAndTrim() {
        assertEquals(Severity.HIGH, Severity.fromString("high"));
        assertEquals(Severity.CRITICAL, Severity.fromString("  critical  "));
        assertEquals(Severity.MEDIUM, Severity.fromString("Medium"));
    }

    @Test
    @DisplayName("fromString : null, blank et inconnu → UNKNOWN")
    void nullBlankUnknown() {
        assertEquals(Severity.UNKNOWN, Severity.fromString(null));
        assertEquals(Severity.UNKNOWN, Severity.fromString(""));
        assertEquals(Severity.UNKNOWN, Severity.fromString("   "));
        assertEquals(Severity.UNKNOWN, Severity.fromString("SUPER_CRITICAL"));
    }

    @Test
    @DisplayName("rangs de sévérité décendants")
    void ranks() {
        assertEquals(4, Severity.CRITICAL.getRank());
        assertEquals(3, Severity.HIGH.getRank());
        assertEquals(2, Severity.MEDIUM.getRank());
        assertEquals(1, Severity.LOW.getRank());
        assertEquals(0, Severity.UNKNOWN.getRank());
    }
}
