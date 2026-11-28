package net.devguard.analysis.infra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class SourceCitation {

    @Column(name = "source_identifier", nullable = false)
    private String identifier;

    @Column(name = "source_url")
    private String url;

    @Column(name = "source_label")
    private String label;

    protected SourceCitation() {
    }

    public SourceCitation(String identifier, String url, String label) {
        this.identifier = identifier;
        this.url = url;
        this.label = label;
    }

    public String getIdentifier() {
        return identifier;
    }

    public String getUrl() {
        return url;
    }

    public String getLabel() {
        return label;
    }
}
