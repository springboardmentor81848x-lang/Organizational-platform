package com.okgap.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"job_role_id", "skill_id"}))
public class RoleSkillRequirement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false) private JobRole jobRole;
    @ManyToOne(optional = false) private Skill skill;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Proficiency requiredLevel;
    private int version = 1;
}
