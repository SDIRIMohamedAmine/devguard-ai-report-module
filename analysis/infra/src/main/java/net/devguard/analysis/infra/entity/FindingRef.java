package net.devguard.analysis.infra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import net.devguard.analysis.infra.enums.Severity;

@Embeddable
public class FindingRef {

    @Column(name = "cve_id", nullable = false)
    private String cveId;

    @Column(name = "package_name")
    private String packageName;

    @Column(name = "installed_version")
    private String installedVersion;

    @Column(name = "fixed_version")
    private String fixedVersion;

    @Column(name = "severity")
    private String severity;

    @Column(name = "scanner_description", columnDefinition = "TEXT")
    private String scannerDescription;

    @Column(name = "layer_or_source")
    private String layerOrSource;

    protected FindingRef() {
    }

    public FindingRef(String cveId, String packageName, String installedVersion,
                      String fixedVersion, String severity,
                      String scannerDescription, String layerOrSource) {
        this.cveId = cveId;
        this.packageName = packageName;
        this.installedVersion = installedVersion;
        this.fixedVersion = fixedVersion;
        this.severity = severity;
        this.scannerDescription = scannerDescription;
        this.layerOrSource = layerOrSource;
    }

    public String getCveId() {
        return cveId;
    }

    public String getPackageName() {
        return packageName;
    }

    public String getInstalledVersion() {
        return installedVersion;
    }

    public String getFixedVersion() {
        return fixedVersion;
    }

    public String getSeverity() {
        return severity;
    }

    public Severity getSeverityEnum() {
        return Severity.fromString(severity);
    }

    public String getScannerDescription() {
        return scannerDescription;
    }

    public String getLayerOrSource() {
        return layerOrSource;
    }

    public String groupingKey() {
        return cveId + "|" + (packageName == null ? "" : packageName);
    }
}
