package com.okgap.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class Skill {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private String name;
    @Column(nullable = false) private String category;
    @Column(length = 500) private String description;
    private boolean active = true;
    public Skill(String name, String category, String description) {
        this.name = name; this.category = category; this.description = description;
    }
}
