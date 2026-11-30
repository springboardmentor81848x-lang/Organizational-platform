package com.okgap.domain;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Entity @Table(name = "app_user") @Getter @Setter @NoArgsConstructor
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private String email;
    private String passwordHash;
    @Column(nullable = false) private String fullName;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Role role;
    private boolean active = true;
    private String jobTitle;
    private Integer yearsExperience;
    private String education;
    @Column(length = 1000) private String bio;
    @ManyToOne private Department department;
    @ManyToOne private Team team;
    @ManyToOne private JobRole jobRole;
    private Instant createdAt = Instant.now();
}
