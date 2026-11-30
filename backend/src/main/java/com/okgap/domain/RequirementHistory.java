package com.okgap.domain;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

/** Competency version control: one row per requirement change. */
@Entity @Getter @Setter @NoArgsConstructor
public class RequirementHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private Long jobRoleId;
    private String skillName;
    @Enumerated(EnumType.STRING) private Proficiency oldLevel;
    @Enumerated(EnumType.STRING) private Proficiency newLevel;
    private int version;
    private String changedBy;
    private Instant changedAt = Instant.now();
}
