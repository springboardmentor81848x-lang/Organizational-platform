package com.okgap.service;

import com.okgap.domain.*;
import com.okgap.repo.*;
import java.util.*;
import org.springframework.stereotype.Service;

/** Scopes every manager query to the teams that manager is assigned to. */
@Service
public class TeamService {
    public record MemberSummary(Long id, String fullName, String email, String jobTitle, String jobRoleName, String teamName,
                                int skillCount, double avgLevel, long belowRequired, long pendingReviews) {}

    private final UserRepository users;
    private final EmployeeSkillRepository empSkills;
    private final SkillRows rows;

    public TeamService(UserRepository users, EmployeeSkillRepository empSkills, SkillRows rows) {
        this.users = users; this.empSkills = empSkills; this.rows = rows;
    }

    public List<User> members(User manager) {
        return users.findByTeamManagerId(manager.getId()).stream()
                .filter(u -> u.isActive() && !u.getId().equals(manager.getId()))
                .sorted(Comparator.comparing(User::getFullName)).toList();
    }

    public List<MemberSummary> summaries(User manager) {
        var members = members(manager);
        Map<Long, Long> pending = new HashMap<>();
        if (!members.isEmpty()) {
            empSkills.findByUserIdInAndReviewStatus(members.stream().map(User::getId).toList(), ReviewStatus.PENDING)
                    .forEach(e -> pending.merge(e.getUser().getId(), 1L, Long::sum));
        }
        return members.stream().map(u -> {
            var r = rows.forUser(u);
            return new MemberSummary(u.getId(), u.getFullName(), u.getEmail(), u.getJobTitle(),
                    u.getJobRole() == null ? null : u.getJobRole().getName(), u.getTeam() == null ? null : u.getTeam().getName(),
                    (int) r.stream().filter(Dtos.SkillRow::rated).count(), SkillRows.average(r), SkillRows.belowRequired(r),
                    pending.getOrDefault(u.getId(), 0L));
        }).toList();
    }
}
