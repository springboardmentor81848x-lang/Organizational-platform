package com.okgap.repo;

import com.okgap.domain.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    List<User> findByTeamManagerId(Long managerId);
    List<User> findByDepartmentId(Long departmentId);
    List<User> findByTeamId(Long teamId);
    long countByRole(Role role);
    long countByActive(boolean active);
}
