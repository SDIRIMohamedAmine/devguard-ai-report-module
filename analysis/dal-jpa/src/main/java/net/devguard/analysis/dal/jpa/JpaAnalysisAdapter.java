package net.devguard.analysis.dal.jpa;

import net.devguard.analysis.dal.api.AnalysisRepository;
import net.devguard.analysis.dal.jpa.repo.JpaChatMessageRepository;
import net.devguard.analysis.dal.jpa.repo.JpaReportRepository;
import net.devguard.analysis.dal.jpa.repo.JpaVulnerabilityAnalysisRepository;
import net.devguard.analysis.infra.entity.ChatMessageEntity;
import net.devguard.analysis.infra.entity.ReportEntity;
import net.devguard.analysis.infra.entity.VulnerabilityAnalysis;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
public class JpaAnalysisAdapter implements AnalysisRepository {

    private final JpaReportRepository reportRepository;
    private final JpaVulnerabilityAnalysisRepository analysisRepository;
    private final JpaChatMessageRepository chatMessageRepository;

    public JpaAnalysisAdapter(JpaReportRepository reportRepository,
                              JpaVulnerabilityAnalysisRepository analysisRepository,
                              JpaChatMessageRepository chatMessageRepository) {
        this.reportRepository = reportRepository;
        this.analysisRepository = analysisRepository;
        this.chatMessageRepository = chatMessageRepository;
    }

    @Override
    public ReportEntity saveReport(ReportEntity report) {
        return reportRepository.save(report);
    }

    @Override
    public Optional<ReportEntity> findReportByScanId(String scanId) {
        return reportRepository.findById(scanId);
    }

    @Override
    public List<ReportEntity> findAllReports() {
        return reportRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @Override
    public Map<String, Long> countAnalysesByScanId() {
        return analysisRepository.countByScanIdAsMap();
    }

    @Override
    public void saveAnalysis(VulnerabilityAnalysis analysis) {
        analysisRepository.save(analysis);
    }

    @Override
    public List<VulnerabilityAnalysis> findAnalysesByScanId(String scanId) {
        return analysisRepository.findByScanId(scanId);
    }

    @Override
    public boolean existsByScanId(String scanId) {
        return reportRepository.existsById(scanId);
    }

    @Override
    public ChatMessageEntity saveChatMessage(ChatMessageEntity message) {
        return chatMessageRepository.save(message);
    }

    @Override
    public List<ChatMessageEntity> findChatMessagesByScanId(String scanId) {
        return chatMessageRepository.findByScanIdOrderByIdAsc(scanId);
    }
}
