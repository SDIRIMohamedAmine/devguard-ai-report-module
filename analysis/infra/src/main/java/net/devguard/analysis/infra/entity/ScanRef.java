package net.devguard.analysis.infra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ScanRef {

    @Column(name = "image")
    private String image;

    @Column(name = "scanner_version")
    private String scannerVersion;

    @Column(name = "scan_date")
    private String scanDate;

    protected ScanRef() {
    }

    public ScanRef(String image, String scannerVersion, String scanDate) {
        this.image = image;
        this.scannerVersion = scannerVersion;
        this.scanDate = scanDate;
    }

    public String getImage() {
        return image;
    }

    public String getScannerVersion() {
        return scannerVersion;
    }

    public String getScanDate() {
        return scanDate;
    }
}
