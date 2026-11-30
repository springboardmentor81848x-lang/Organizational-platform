package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import com.okgap.service.Dtos.SkillRow;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** One endpoint per role. Every figure is computed from the database on request. */
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final UserRepository users;
    private final SkillRepository skills;
    private final JobRoleRepository jobRoles;
    private final DepartmentRepository depts;
    private final RoleSkillRequirementRepository reqs;
    private final AuditLogRepository audit;
    private final SkillRows rows;
    private final TeamService team;

    public DashboardController(UserRepository users, SkillRepository skills, JobRoleRepository jobRoles, DepartmentRepository depts,
                               RoleSkillRequirementRepository reqs, AuditLogRepository audit, SkillRows rows, TeamService team) {
        this.users = users; this.skills = skills; this.jobRoles = jobRoles; this.depts = depts;
        this.reqs = reqs; this.audit = audit; this.rows = rows; this.team = team;
    }

    private Map<String, Object> personal(User me) {
        List<SkillRow> r = rows.forUser(me);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("fullName", me.getFullName());
        m.put("jobRole", me.getJobRole() == null ? null : me.getJobRole().getName());
        m.put("ratedSkills", r.stream().filter(SkillRow::rated).count());
        m.put("requiredSkills", r.stream().filter(x -> x.requiredLevel() != null).count());
        m.put("belowRequired", SkillRows.belowRequired(r));
        m.put("avgLevel", SkillRows.average(r));
        m.put("pendingReviews", r.stream().filter(x -> x.reviewStatus() == ReviewStatus.PENDING).count());
        m.put("skills", r);
        return m;
    }

    @GetMapping("/employee") @PreAuthorize("hasRole('EMPLOYEE')")
    Map<String, Object> employee(@AuthenticationPrincipal User me) { return personal(me); }

    @GetMapping("/mentor") @PreAuthorize("hasRole('MENTOR')")
    Map<String, Object> mentor(@AuthenticationPrincipal User me) {
        var m = personal(me);
        @SuppressWarnings("unchecked") var all = (List<SkillRow>) m.get("skills");
        m.put("expertise", all.stream().filter(x -> x.rated() && x.level().level() >= Proficiency.ADVANCED.level()).toList());
        return m;
    }

    @GetMapping("/manager") @PreAuthorize("hasRole('MANAGER')")
    Map<String, Object> manager(@AuthenticationPrincipal User me) {
        var members = team.summaries(me);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("teamSize", members.size());
        m.put("withGaps", members.stream().filter(x -> x.belowRequired() > 0).count());
        m.put("pendingReviews", members.stream().mapToLong(TeamService.MemberSummary::pendingReviews).sum());
        m.put("members", members);
        return m;
    }

    @GetMapping("/hr") @PreAuthorize("hasRole('HR')")
    Map<String, Object> hr() {
        Map<String, Object> m = new LinkedHashMap<>();
        var all = users.findAll();
        m.put("employees", all.stream().filter(User::isActive).count());
        m.put("skills", skills.findAll().stream().filter(Skill::isActive).count());
        m.put("jobRoles", jobRoles.count());
        m.put("rolesWithRequirements", jobRoles.findAll().stream().filter(j -> reqs.countByJobRoleId(j.getId()) > 0).count());
        m.put("skillsByCategory", skills.findAll().stream().filter(Skill::isActive)
                .collect(Collectors.groupingBy(Skill::getCategory, TreeMap::new, Collectors.counting())));
        m.put("employeesByDepartment", all.stream().filter(User::isActive)
                .collect(Collectors.groupingBy(u -> u.getDepartment() == null ? "Unassigned" : u.getDepartment().getName(), TreeMap::new, Collectors.counting())));
        return m;
    }

    @GetMapping("/admin") @PreAuthorize("hasRole('ADMIN')")
    Map<String, Object> admin() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalUsers", users.count());
        m.put("activeUsers", users.countByActive(true));
        m.put("inactiveUsers", users.countByActive(false));
        m.put("departments", depts.count());
        m.put("failedLogins24h", audit.countByActionAndAtAfter("LOGIN_FAILED", Instant.now().minus(24, ChronoUnit.HOURS)));
        Map<String, Long> byRole = new LinkedHashMap<>();
        for (Role r : Role.values()) byRole.put(r.name(), users.countByRole(r));
        m.put("usersByRole", byRole);
        m.put("recentActivity", audit.findTop8ByOrderByAtDesc());
        return m;
    }
}
