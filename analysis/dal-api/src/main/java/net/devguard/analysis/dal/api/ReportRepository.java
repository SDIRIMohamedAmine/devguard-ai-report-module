package net.devguard.analysis.dal.api;

import net.devguard.analysis.infra.entity.ReportEntity;

import java.util.Optional;

public interface ReportRepository {

    ReportEntity save(ReportEntity report);

    Optional<ReportEntity> findByScanId(String scanId);
}
