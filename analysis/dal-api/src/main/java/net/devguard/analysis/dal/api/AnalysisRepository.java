package net.devguard.analysis.dal.api;

import net.devguard.analysis.infra.entity.ChatMessageEntity;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface AnalysisRepository {

    ReportEntity saveReport(ReportEntity report);

    Optional<ReportEntity> findReportByScanId(String scanId);

    /** Historique des rapports, du plus recent au plus ancien. */
    List<ReportEntity> findAllReports();

    /** Nombre de vulnerabilites par scanId (affiche dans la liste des rapports). */
    Map<String, Long> countAnalysesByScanId();

    void saveAnalysis(VulnerabilityAnalysis analysis);

    List<VulnerabilityAnalysis> findAnalysesByScanId(String scanId);

    boolean existsByScanId(String scanId);

    /** Enregistre un tour de conversation (question ou reponse) du rapport. */
    ChatMessageEntity saveChatMessage(ChatMessageEntity message);

    /** Conversation complete d'un rapport, du plus ancien au plus recent. */
    List<ChatMessageEntity> findChatMessagesByScanId(String scanId);
}
