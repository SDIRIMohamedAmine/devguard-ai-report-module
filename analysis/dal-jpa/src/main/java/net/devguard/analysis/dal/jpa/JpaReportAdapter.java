package net.devguard.analysis.dal.jpa;

import net.devguard.analysis.dal.api.ReportRepository;
import net.devguard.analysis.dal.jpa.repo.JpaReportRepository;
import net.devguard.analysis.infra.entity.ReportEntity;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaReportAdapter implements ReportRepository {

    private final JpaReportRepository repository;

    public JpaReportAdapter(JpaReportRepository repository) {
        this.repository = repository;
    }

    @Override
    public ReportEntity save(ReportEntity report) {
        return repository.save(report);
    }

    @Override
    public Optional<ReportEntity> findByScanId(String scanId) {
        return repository.findById(scanId);
    }
}
