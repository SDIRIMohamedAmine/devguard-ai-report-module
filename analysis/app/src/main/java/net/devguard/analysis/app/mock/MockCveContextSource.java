package net.devguard.analysis.app.mock;

import net.devguard.analysis.dal.api.CveContextSource;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Source de contexte CVE mock (profil mock) : simule les réponses NVD
 * pour les 7 CVE du scan mock, sans appel réseau.
 */
@Component
@Profile("mock")
public class MockCveContextSource implements CveContextSource {

    private static final Map<String, CveContext> CONTEXTS = Map.of(
            "CVE-2023-44487", new CveContext(
                    "CVE-2023-44487",
                    "The HTTP/2 protocol allows a denial of service (server resource consumption) because request cancellation can reset many streams at once, known as Rapid Reset.",
                    "7.5", "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2023-44487",
                            "https://github.com/nginx/nginx/commit/47b63b4"),
                    "2023-10-10T13:15:00Z", "2024-06-14T17:15:00Z"),
            "CVE-2024-3094", new CveContext(
                    "CVE-2024-3094",
                    "Malicious code was discovered in the upstream tarballs of xz, specifically versions 5.6.0 and 5.6.1, which contain a backdoor that allows unauthorized access via sshd.",
                    "10.0", "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2024-3094",
                            "https://www.openwall.com/lists/oss-security/2024/03/29/3"),
                    "2024-03-29T00:00:00Z", "2024-04-15T00:00:00Z"),
            "CVE-2023-4911", new CveContext(
                    "CVE-2023-4911",
                    "A buffer overflow was discovered in the GNU C Library's dynamic loader when processing GLIBC_TUNABLES environment variables, allowing local privilege escalation.",
                    "7.8", "CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2023-4911"),
                    "2023-10-03T00:00:00Z", "2024-02-08T00:00:00Z"),
            "CVE-2024-6387", new CveContext(
                    "CVE-2024-6387",
                    "A signal handler race condition in OpenSSH's server (sshd) allows unauthenticated remote code execution as root on glibc-based Linux systems, named regreSSHion.",
                    "8.1", "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2024-6387"),
                    "2024-07-01T00:00:00Z", "2024-07-10T00:00:00Z"),
            "CVE-2023-38545", new CveContext(
                    "CVE-2023-38545",
                    "A heap buffer overflow in the SOCKS5 proxy handshake in curl allows a remote server to overflow the heap via a crafted hostname.",
                    "9.8", "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2023-38545"),
                    "2023-10-11T00:00:00Z", "2024-03-14T00:00:00Z"),
            "CVE-2022-0778", new CveContext(
                    "CVE-2022-0778",
                    "OpenSSL's BN_mod_sqrt() function enters an infinite loop for non-prime moduli, causing a denial of service when parsing invalid DH parameters.",
                    "7.5", "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2022-0778"),
                    "2022-03-15T00:00:00Z", "2023-11-08T00:00:00Z"),
            "CVE-2024-21626", new CveContext(
                    "CVE-2024-21626",
                    "A file descriptor leak in runc allows a malicious container to escape the container filesystem and potentially access the host, via a leaked internal file descriptor.",
                    "8.6", "CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:H",
                    List.of("https://nvd.nist.gov/vuln/detail/CVE-2024-21626"),
                    "2024-01-31T00:00:00Z", "2024-06-14T00:00:00Z")
    );

    @Override
    public Optional<CveContext> fetchContext(String cveId) {
        return Optional.ofNullable(CONTEXTS.get(cveId));
    }
}
