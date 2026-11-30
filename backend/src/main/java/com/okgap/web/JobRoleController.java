package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.Comparator;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Competency framework: job roles, required proficiency per skill, and a version history of every change. */
@RestController
@RequestMapping("/api/job-roles")
public class JobRoleController {
    record JobRoleReq(@NotBlank String name, Long departmentId) {}
    record LevelReq(@NotNull Proficiency level) {}
    record JobRoleDto(Long id, String name, Long departmentId, String departmentName, long requirementCount) {}
    record RequirementDto(Long skillId, String skillName, String category, Proficiency requiredLevel, int version) {}

    private final JobRoleRepository jobRoles;
    private final DepartmentRepository depts;
    private final SkillRepository skills;
    private final RoleSkillRequirementRepository reqs;
    private final RequirementHistoryRepository history;
    private final AuditService audit;

    public JobRoleController(JobRoleRepository jobRoles, DepartmentRepository depts, SkillRepository skills,
                             RoleSkillRequirementRepository reqs, RequirementHistoryRepository history, AuditService audit) {
        this.jobRoles = jobRoles; this.depts = depts; this.skills = skills; this.reqs = reqs;
        this.history = history; this.audit = audit;
    }

    private JobRoleDto dto(JobRole j) {
        var d = j.getDepartment();
        return new JobRoleDto(j.getId(), j.getName(), d == null ? null : d.getId(), d == null ? null : d.getName(), reqs.countByJobRoleId(j.getId()));
    }

    @GetMapping
    List<JobRoleDto> list() { return jobRoles.findAll().stream().map(this::dto).sorted(Comparator.comparing(JobRoleDto::name)).toList(); }

    @PostMapping @PreAuthorize("hasRole('HR')")
    JobRoleDto create(@Valid @RequestBody JobRoleReq req, @AuthenticationPrincipal User me) {
        var j = new JobRole(req.name().trim(), req.departmentId() == null ? null : depts.findById(req.departmentId()).orElseThrow(() -> ApiException.notFound("Department")));
        jobRoles.save(j);
        audit.log(me.getEmail(), "JOB_ROLE_CREATED", j.getName());
        return dto(j);
    }

    @GetMapping("/{id}/requirements")
    List<RequirementDto> requirements(@PathVariable Long id) {
        return reqs.findByJobRoleId(id).stream()
                .map(r -> new RequirementDto(r.getSkill().getId(), r.getSkill().getName(), r.getSkill().getCategory(), r.getRequiredLevel(), r.getVersion()))
                .sorted(Comparator.comparing(RequirementDto::skillName)).toList();
    }

    @PutMapping("/{id}/requirements/{skillId}") @PreAuthorize("hasRole('HR')")
    RequirementDto setRequirement(@PathVariable Long id, @PathVariable Long skillId, @Valid @RequestBody LevelReq req,
                                  @AuthenticationPrincipal User me) {
        if (req.level() == Proficiency.UNAWARE) throw ApiException.bad("A required level must be Beginner or higher.");
        var job = jobRoles.findById(id).orElseThrow(() -> ApiException.notFound("Job role"));
        var skill = skills.findById(skillId).filter(Skill::isActive).orElseThrow(() -> ApiException.notFound("Skill"));
        var existing = reqs.findByJobRoleIdAndSkillId(id, skillId).orElse(null);
        var r = existing != null ? existing : new RoleSkillRequirement();
        Proficiency old = existing == null ? null : existing.getRequiredLevel();
        if (old == req.level()) return new RequirementDto(skillId, skill.getName(), skill.getCategory(), old, r.getVersion());
        if (existing == null) { r.setJobRole(job); r.setSkill(skill); } else r.setVersion(r.getVersion() + 1);
        r.setRequiredLevel(req.level());
        reqs.save(r);
        var h = new RequirementHistory();
        h.setJobRoleId(id); h.setSkillName(skill.getName()); h.setOldLevel(old); h.setNewLevel(req.level());
        h.setVersion(r.getVersion()); h.setChangedBy(me.getEmail());
        history.save(h);
        audit.log(me.getEmail(), "REQUIREMENT_CHANGED", job.getName() + " / " + skill.getName() + " -> " + req.level());
        return new RequirementDto(skillId, skill.getName(), skill.getCategory(), r.getRequiredLevel(), r.getVersion());
    }

    @DeleteMapping("/{id}/requirements/{skillId}") @PreAuthorize("hasRole('HR')")
    void removeRequirement(@PathVariable Long id, @PathVariable Long skillId, @AuthenticationPrincipal User me) {
        reqs.findByJobRoleIdAndSkillId(id, skillId).ifPresent(r -> {
            var h = new RequirementHistory();
            h.setJobRoleId(id); h.setSkillName(r.getSkill().getName()); h.setOldLevel(r.getRequiredLevel());
            h.setNewLevel(null); h.setVersion(r.getVersion() + 1); h.setChangedBy(me.getEmail());
            history.save(h);
            reqs.delete(r);
            audit.log(me.getEmail(), "REQUIREMENT_REMOVED", r.getJobRole().getName() + " / " + r.getSkill().getName());
        });
    }

    @GetMapping("/{id}/history") @PreAuthorize("hasRole('HR')")
    List<RequirementHistory> history(@PathVariable Long id) { return history.findTop50ByJobRoleIdOrderByChangedAtDesc(id); }
}
