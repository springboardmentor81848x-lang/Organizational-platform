package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import com.okgap.service.Dtos.UserDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

/** System Administrator: accounts, roles, organisation structure and audit records. */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    record CreateUserReq(@Email @NotBlank String email, @NotBlank String fullName, @NotNull Role role,
                         @Size(min = 8, message = "must be at least 8 characters") String password,
                         Long departmentId, Long teamId, Long jobRoleId, String jobTitle) {}
    record UpdateUserReq(@NotBlank String fullName, @NotNull Role role, boolean active,
                         Long departmentId, Long teamId, Long jobRoleId, String jobTitle) {}
    record DeptReq(@NotBlank String name) {}
    record TeamReq(@NotBlank String name, @NotNull Long departmentId, Long managerId) {}
    record RoleInfo(Role role, String label, String summary, long users, List<String> permissions) {}

    private final UserRepository users;
    private final DepartmentRepository depts;
    private final TeamRepository teams;
    private final JobRoleRepository jobRoles;
    private final AuditLogRepository auditRepo;
    private final AuditService audit;
    private final PasswordEncoder encoder;

    public AdminController(UserRepository users, DepartmentRepository depts, TeamRepository teams, JobRoleRepository jobRoles,
                           AuditLogRepository auditRepo, AuditService audit, PasswordEncoder encoder) {
        this.users = users; this.depts = depts; this.teams = teams; this.jobRoles = jobRoles;
        this.auditRepo = auditRepo; this.audit = audit; this.encoder = encoder;
    }

    private void apply(User u, Long deptId, Long teamId, Long jobRoleId) {
        u.setDepartment(deptId == null ? null : depts.findById(deptId).orElseThrow(() -> ApiException.notFound("Department")));
        u.setTeam(teamId == null ? null : teams.findById(teamId).orElseThrow(() -> ApiException.notFound("Team")));
        u.setJobRole(jobRoleId == null ? null : jobRoles.findById(jobRoleId).orElseThrow(() -> ApiException.notFound("Job role")));
    }

    @GetMapping("/users")
    List<UserDto> users() { return users.findAll().stream().map(UserDto::from).sorted(Comparator.comparing(UserDto::fullName)).toList(); }

    @PostMapping("/users")
    UserDto create(@Valid @RequestBody CreateUserReq req, @AuthenticationPrincipal User me) {
        if (users.findByEmailIgnoreCase(req.email()).isPresent()) throw new ApiException(HttpStatus.CONFLICT, "An account with that email already exists.");
        var u = new User();
        u.setEmail(req.email().trim().toLowerCase()); u.setFullName(req.fullName().trim()); u.setRole(req.role());
        u.setPasswordHash(encoder.encode(req.password())); u.setJobTitle(req.jobTitle());
        apply(u, req.departmentId(), req.teamId(), req.jobRoleId());
        users.save(u);
        audit.log(me.getEmail(), "USER_CREATED", u.getEmail() + " as " + u.getRole());
        return UserDto.from(u);
    }

    @PutMapping("/users/{id}")
    UserDto update(@PathVariable Long id, @Valid @RequestBody UpdateUserReq req, @AuthenticationPrincipal User me) {
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        if (u.getId().equals(me.getId()) && (!req.active() || req.role() != Role.ADMIN))
            throw ApiException.bad("You cannot deactivate your own account or remove your own administrator role.");
        if (u.getRole() != req.role()) audit.log(me.getEmail(), "ROLE_CHANGED", u.getEmail() + ": " + u.getRole() + " -> " + req.role());
        if (u.isActive() != req.active()) audit.log(me.getEmail(), req.active() ? "USER_ACTIVATED" : "USER_DEACTIVATED", u.getEmail());
        u.setFullName(req.fullName().trim()); u.setRole(req.role()); u.setActive(req.active()); u.setJobTitle(req.jobTitle());
        apply(u, req.departmentId(), req.teamId(), req.jobRoleId());
        return UserDto.from(users.save(u));
    }

    @GetMapping("/audit")
    List<AuditLog> audit() { return auditRepo.findTop200ByOrderByAtDesc(); }

    @GetMapping("/roles")
    List<RoleInfo> roles() {
        Map<Role, long[]> counts = new EnumMap<>(Role.class);
        for (Role r : Role.values()) counts.put(r, new long[]{users.countByRole(r)});
        return List.of(
            new RoleInfo(Role.EMPLOYEE, "Employee", "Maintains own profile, skills and learning.", counts.get(Role.EMPLOYEE)[0],
                List.of("Edit own profile and skills", "Add skill evidence for review", "View own gaps and recommendations")),
            new RoleInfo(Role.MANAGER, "Team Lead / Manager", "Reviews the skills of the assigned team.", counts.get(Role.MANAGER)[0],
                List.of("View assigned team only", "Review skill evidence", "No access to private chats")),
            new RoleInfo(Role.MENTOR, "Mentor", "Guides accepted mentees.", counts.get(Role.MENTOR)[0],
                List.of("Maintain mentor profile and expertise", "See accepted mentees only", "Cannot change official assessment results")),
            new RoleInfo(Role.HR, "HR Specialist", "Competency framework, learning catalogue and workforce reports.", counts.get(Role.HR)[0],
                List.of("Manage skill catalogue and role requirements", "Search the employee directory", "No default access to private chats")),
            new RoleInfo(Role.DEPT_HEAD, "Department Head", "Department-level capability view.", counts.get(Role.DEPT_HEAD)[0],
                List.of("Department-level aggregates", "Employee detail only where required")),
            new RoleInfo(Role.ADMIN, "System Administrator", "Accounts, roles, structure, audit and security.", counts.get(Role.ADMIN)[0],
                List.of("Manage users, roles and structure", "Review audit records", "Least privilege: no private chat access")));
    }

    // ----- organisation structure -----
    @PostMapping("/departments")
    Map<String, Object> createDept(@Valid @RequestBody DeptReq req, @AuthenticationPrincipal User me) {
        var d = depts.save(new Department(req.name().trim()));
        audit.log(me.getEmail(), "DEPARTMENT_CREATED", d.getName());
        return Map.of("id", d.getId(), "name", d.getName());
    }

    @PutMapping("/departments/{id}")
    Map<String, Object> renameDept(@PathVariable Long id, @Valid @RequestBody DeptReq req, @AuthenticationPrincipal User me) {
        var d = depts.findById(id).orElseThrow(() -> ApiException.notFound("Department"));
        d.setName(req.name().trim()); depts.save(d);
        audit.log(me.getEmail(), "DEPARTMENT_RENAMED", d.getName());
        return Map.of("id", d.getId(), "name", d.getName());
    }

    @PostMapping("/teams")
    Map<String, Object> createTeam(@Valid @RequestBody TeamReq req, @AuthenticationPrincipal User me) { return saveTeam(new Team(), req, me, "TEAM_CREATED"); }

    @PutMapping("/teams/{id}")
    Map<String, Object> updateTeam(@PathVariable Long id, @Valid @RequestBody TeamReq req, @AuthenticationPrincipal User me) {
        return saveTeam(teams.findById(id).orElseThrow(() -> ApiException.notFound("Team")), req, me, "TEAM_UPDATED");
    }

    private Map<String, Object> saveTeam(Team t, TeamReq req, User me, String action) {
        t.setName(req.name().trim());
        t.setDepartment(depts.findById(req.departmentId()).orElseThrow(() -> ApiException.notFound("Department")));
        if (req.managerId() == null) t.setManager(null);
        else {
            var m = users.findById(req.managerId()).orElseThrow(() -> ApiException.notFound("Manager"));
            if (m.getRole() != Role.MANAGER) throw ApiException.bad("A team manager must have the Team Lead / Manager role.");
            t.setManager(m);
        }
        teams.save(t);
        audit.log(me.getEmail(), action, t.getName());
        return Map.of("id", t.getId(), "name", t.getName());
    }
}
