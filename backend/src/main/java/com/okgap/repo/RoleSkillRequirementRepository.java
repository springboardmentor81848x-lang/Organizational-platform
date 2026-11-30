package com.okgap.repo;

import com.okgap.domain.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleSkillRequirementRepository extends JpaRepository<RoleSkillRequirement, Long> {
    List<RoleSkillRequirement> findByJobRoleId(Long jobRoleId);
    Optional<RoleSkillRequirement> findByJobRoleIdAndSkillId(Long jobRoleId, Long skillId);
    long countByJobRoleId(Long jobRoleId);
}
