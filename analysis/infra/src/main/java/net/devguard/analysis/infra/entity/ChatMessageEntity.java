package net.devguard.analysis.infra.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Un tour de conversation avec l'assistant IA, adossé au rapport.
 *
 * <p>Le rapport est identifié par {@code scan_id} (clé primaire de
 * {@link ReportEntity}) : une conversation vit et meurt avec son rapport, ce
 * qui permet de la restituer à chaque chargement de la page sans identifiant de
 * session côté client.</p>
 */
@Entity
@Table(name = "analysis_chat_message",
        indexes = @Index(name = "idx_analysis_chat_message_scan", columnList = "scan_id"))
public class ChatMessageEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "scan_id", nullable = false)
    private String scanId;

    /** {@code user} ou {@code assistant}. */
    @Column(name = "role", nullable = false, length = 16)
    private String role;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected ChatMessageEntity() {
    }

    public ChatMessageEntity(String scanId, String role, String content) {
        this.scanId = scanId;
        this.role = role;
        this.content = content;
    }

    public Long getId() {
        return id;
    }

    public String getScanId() {
        return scanId;
    }

    public String getRole() {
        return role;
    }

    public String getContent() {
        return content;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
