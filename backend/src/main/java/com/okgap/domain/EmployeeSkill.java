package com.okgap.domain;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "skill_id"}))
public class EmployeeSkill {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false) private User user;
    @ManyToOne(optional = false) private Skill skill;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Proficiency level;
    @Column(length = 1000) private String evidence;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private ReviewStatus reviewStatus = ReviewStatus.NONE;
    private Instant updatedAt = Instant.now();
}
