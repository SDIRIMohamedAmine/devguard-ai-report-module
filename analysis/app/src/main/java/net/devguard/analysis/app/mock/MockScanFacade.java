package net.devguard.analysis.app.mock;

import net.devguard.analysis.service.impl.ScanFacadePort;

import java.util.List;
import java.util.Optional;

/**
 * Façade simulée du module scan : simule la sortie du scanner
 * sur une image nginx:1.24 avec 7 CVE réelles.
 *
 * Instanciée par {@link net.devguard.analysis.app.ScanFacadeConfig} quand
 * {@code devguard.scan.base-url} est vide et que le profil actif est {@code mock}.
 */
public class MockScanFacade implements ScanFacadePort {

    @Override
    public Optional<ScanSummary> getScanSummary(String scanId, String userId) {
        return Optional.of(new ScanSummary(
                scanId,
                "nginx:1.24",
                "Clair 4.7.4",
                "2026-11-17T10:00:00Z",
                "TERMINATED"
        ));
    }

    @Override
    public List<ScanSummary> listScans(String userId) {
        return List.of(
                new ScanSummary("scan-001", "nginx:1.24", "Clair 4.7.4",
                        "2026-11-17T10:00:00Z", "TERMINATED"),
                new ScanSummary("scan-002", "billing-api:1.4", "Clair 4.7.4",
                        "2026-11-17T11:30:00Z", "TERMINATED"),
                new ScanSummary("scan-003", "devguard/does-not-exist:0.0.1", null,
                        "2026-11-17T12:15:00Z", "FAILED")
        );
    }

    @Override
    public List<FindingDto> getFindings(String scanId, String userId) {
        return List.of(
                new FindingDto(
                        "CVE-2023-44487", "nginx", "1.24.0", "1.25.3", "HIGH",
                        "HTTP/2 Rapid Reset attack enables denial of service via stream reset flooding.",
                        "layer:sha256:a1b2c3"),
                new FindingDto(
                        "CVE-2024-3094", "xz-utils", "5.6.1-1", "5.6.1+really5.4.5-1", "CRITICAL",
                        "Malicious code in xz backdoored liblzma, allowing unauthorized access via sshd.",
                        "layer:sha256:d4e5f6"),
                new FindingDto(
                        "CVE-2023-4911", "glibc", "2.38-0ubuntu7", "2.38-0ubuntu7.3", "HIGH",
                        "Looney Tunables: buffer overflow in GLIBC_TUNABLES processing allows local privilege escalation.",
                        "layer:sha256:d4e5f6"),
                new FindingDto(
                        "CVE-2024-6387", "openssh", "9.6p1", "9.8p1", "HIGH",
                        "regreSSHion: signal handler race condition in OpenSSH server allows unauthenticated remote code execution.",
                        "layer:sha256:g7h8i9"),
                new FindingDto(
                        "CVE-2023-38545", "curl", "7.88.1-10", "8.4.0-1", "HIGH",
                        "SOCKS5 heap buffer overflow when curl is asked to pass a hostname to a proxy.",
                        "layer:sha256:g7h8i9"),
                new FindingDto(
                        "CVE-2022-0778", "openssl", "3.0.2-3", "3.0.2-3ubuntu1", "HIGH",
                        "Infinite loop in BN_mod_sqrt() when parsing an invalid DH parameter.",
                        "layer:sha256:j0k1l2"),
                new FindingDto(
                        "CVE-2024-21626", "runc", "1.1.7-1", "1.1.12", "HIGH",
                        "File descriptor leak allows container escape via leaked internal file descriptor.",
                        "layer:sha256:j0k1l2")
        );
    }
}
