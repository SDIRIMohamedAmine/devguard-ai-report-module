package net.devguard.analysis.dal.jpa.repo;

import net.devguard.analysis.infra.entity.ReportEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JpaReportRepository extends JpaRepository<ReportEntity, String> {
}
