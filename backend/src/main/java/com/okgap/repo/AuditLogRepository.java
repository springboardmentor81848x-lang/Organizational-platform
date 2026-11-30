package com.okgap.repo;

import com.okgap.domain.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop200ByOrderByAtDesc();
    List<AuditLog> findTop8ByOrderByAtDesc();
    long countByActionAndAtAfter(String action, Instant after);
}
