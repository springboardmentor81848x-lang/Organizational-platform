package com.okgap.service;

import com.okgap.domain.*;
import java.time.Instant;

/** Response shapes shared by controllers. Entities are never serialised directly. */
public final class Dtos {
    private Dtos() {}

    public record UserDto(Long id, String email, String fullName, Role role, boolean active, String jobTitle,
                          Integer yearsExperience, String education, String bio,
                          Long departmentId, String departmentName, Long teamId, String teamName,
                          Long jobRoleId, String jobRoleName) {
        public static UserDto from(User u) {
            var d = u.getDepartment(); var t = u.getTeam(); var j = u.getJobRole();
            return new UserDto(u.getId(), u.getEmail(), u.getFullName(), u.getRole(), u.isActive(), u.getJobTitle(),
                    u.getYearsExperience(), u.getEducation(), u.getBio(),
                    d == null ? null : d.getId(), d == null ? null : d.getName(),
                    t == null ? null : t.getId(), t == null ? null : t.getName(),
                    j == null ? null : j.getId(), j == null ? null : j.getName());
        }
    }

    public record SkillDto(Long id, String name, String category, String description, boolean active) {
        public static SkillDto from(Skill s) {
            return new SkillDto(s.getId(), s.getName(), s.getCategory(), s.getDescription(), s.isActive());
        }
    }

    /** One skill for one person: current level, level required by their job role (if any), and evidence review state. */
    public record SkillRow(Long recordId, Long skillId, String skillName, String category, Proficiency level,
                           Proficiency requiredLevel, String evidence, ReviewStatus reviewStatus, Instant updatedAt,
                           boolean rated) {
        public int gap() { return requiredLevel == null ? 0 : Math.max(0, requiredLevel.level() - level.level()); }
    }
}
