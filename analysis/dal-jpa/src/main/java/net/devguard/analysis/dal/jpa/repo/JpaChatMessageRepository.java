package net.devguard.analysis.dal.jpa.repo;

import net.devguard.analysis.infra.entity.ChatMessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JpaChatMessageRepository extends JpaRepository<ChatMessageEntity, Long> {

    /** Conversation d'un rapport, du plus ancien au plus recent. */
    List<ChatMessageEntity> findByScanIdOrderByIdAsc(String scanId);
}
