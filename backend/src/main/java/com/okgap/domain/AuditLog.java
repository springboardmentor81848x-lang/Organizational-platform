package com.okgap.domain;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String actor;
    @Column(nullable = false) private String action;
    @Column(length = 500) private String detail;
    private Instant at = Instant.now();
}
