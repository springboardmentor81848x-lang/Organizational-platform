package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import com.okgap.service.Dtos.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** A person's own profile and skills. Every endpoint acts on the signed-in user only. */
@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    record ProfileReq(@NotBlank String fullName, String jobTitle, @Min(0) @Max(60) Integer yearsExperience,
                      String education, @Size(max = 1000) String bio) {}
    record SkillReq(@NotNull Proficiency level, @Size(max = 1000) String evidence) {}

    private final UserRepository users;
    private final SkillRepository skills;
    private final EmployeeSkillRepository empSkills;
    private final SkillRows rows;
    private final AuditService audit;

    public ProfileController(UserRepository users, SkillRepository skills, EmployeeSkillRepository empSkills,
                             SkillRows rows, AuditService audit) {
        this.users = users; this.skills = skills; this.empSkills = empSkills; this.rows = rows; this.audit = audit;
    }

    @GetMapping UserDto get(@AuthenticationPrincipal User me) { return UserDto.from(me); }

    @PutMapping
    UserDto update(@AuthenticationPrincipal User me, @Valid @RequestBody ProfileReq req) {
        me.setFullName(req.fullName().trim()); me.setJobTitle(req.jobTitle());
        me.setYearsExperience(req.yearsExperience()); me.setEducation(req.education()); me.setBio(req.bio());
        return UserDto.from(users.save(me));
    }

    @GetMapping("/skills")
    List<SkillRow> mySkills(@AuthenticationPrincipal User me) { return rows.forUser(me); }

    /** Adding or changing evidence sends the entry for manager review; level-only edits keep the existing review state. */
    @PutMapping("/skills/{skillId}")
    SkillRow save(@AuthenticationPrincipal User me, @PathVariable Long skillId, @Valid @RequestBody SkillReq req) {
        var skill = skills.findById(skillId).filter(Skill::isActive).orElseThrow(() -> ApiException.notFound("Skill"));
        var es = empSkills.findByUserIdAndSkillId(me.getId(), skillId).orElseGet(() -> {
            var n = new EmployeeSkill(); n.setUser(me); n.setSkill(skill); return n;
        });
        es.setLevel(req.level());
        String evidence = req.evidence() == null ? "" : req.evidence().trim();
        if (!evidence.equals(es.getEvidence() == null ? "" : es.getEvidence())) {
            es.setEvidence(evidence.isEmpty() ? null : evidence);
            es.setReviewStatus(evidence.isEmpty() ? ReviewStatus.NONE : ReviewStatus.PENDING);
        }
        es.setUpdatedAt(Instant.now());
        empSkills.save(es);
        return rows.forUser(me).stream().filter(r -> r.skillId().equals(skillId)).findFirst().orElseThrow();
    }

    @DeleteMapping("/skills/{skillId}")
    void remove(@AuthenticationPrincipal User me, @PathVariable Long skillId) {
        empSkills.findByUserIdAndSkillId(me.getId(), skillId).ifPresent(empSkills::delete);
    }
}
