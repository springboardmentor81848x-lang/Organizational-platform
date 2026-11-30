package com.okgap.service;

import com.okgap.domain.AuditLog;
import com.okgap.repo.AuditLogRepository;
import org.springframework.stereotype.Service;

/** Records security-relevant events. Never stores message content or passwords. */
@Service
public class AuditService {
    private final AuditLogRepository repo;
    public AuditService(AuditLogRepository repo) { this.repo = repo; }

    public void log(String actor, String action, String detail) {
        var e = new AuditLog();
        e.setActor(actor); e.setAction(action); e.setDetail(detail);
        repo.save(e);
    }
}
