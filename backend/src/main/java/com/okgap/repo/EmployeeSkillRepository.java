package com.okgap.repo;

import com.okgap.domain.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeSkillRepository extends JpaRepository<EmployeeSkill, Long> {
    List<EmployeeSkill> findByUserId(Long userId);
    Optional<EmployeeSkill> findByUserIdAndSkillId(Long userId, Long skillId);
    List<EmployeeSkill> findByUserIdIn(Collection<Long> userIds);
    List<EmployeeSkill> findByUserIdInAndReviewStatus(Collection<Long> userIds, ReviewStatus status);
}
