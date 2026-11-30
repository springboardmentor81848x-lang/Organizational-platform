package com.okgap.repo;

import com.okgap.domain.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RequirementHistoryRepository extends JpaRepository<RequirementHistory, Long> {
    List<RequirementHistory> findTop50ByJobRoleIdOrderByChangedAtDesc(Long jobRoleId);
}
