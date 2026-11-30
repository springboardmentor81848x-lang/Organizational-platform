package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import com.okgap.service.Dtos.SkillDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Skill catalogue / competency taxonomy. Everyone reads it; HR and System Administrators maintain it. */
@RestController
@RequestMapping("/api/skills")
public class SkillController {
    record SkillReq(@NotBlank String name, @NotBlank String category, @Size(max = 500) String description, Boolean active) {}

    private final SkillRepository skills;
    private final AuditService audit;
    public SkillController(SkillRepository skills, AuditService audit) { this.skills = skills; this.audit = audit; }

    @GetMapping
    List<SkillDto> list(@RequestParam(defaultValue = "false") boolean includeInactive, @AuthenticationPrincipal User me) {
        boolean canSeeAll = includeInactive && (me.getRole() == Role.HR || me.getRole() == Role.ADMIN);
        return skills.findAll().stream().filter(s -> canSeeAll || s.isActive()).map(SkillDto::from)
                .sorted(java.util.Comparator.comparing(SkillDto::category).thenComparing(SkillDto::name)).toList();
    }

    @PostMapping @PreAuthorize("hasAnyRole('HR','ADMIN')")
    SkillDto create(@Valid @RequestBody SkillReq req, @AuthenticationPrincipal User me) {
        if (skills.existsByNameIgnoreCase(req.name().trim())) throw new ApiException(HttpStatus.CONFLICT, "A skill with that name already exists.");
        var s = skills.save(new Skill(req.name().trim(), req.category().trim(), req.description()));
        audit.log(me.getEmail(), "SKILL_CREATED", s.getName());
        return SkillDto.from(s);
    }

    @PutMapping("/{id}") @PreAuthorize("hasAnyRole('HR','ADMIN')")
    SkillDto update(@PathVariable Long id, @Valid @RequestBody SkillReq req, @AuthenticationPrincipal User me) {
        var s = skills.findById(id).orElseThrow(() -> ApiException.notFound("Skill"));
        s.setName(req.name().trim()); s.setCategory(req.category().trim()); s.setDescription(req.description());
        if (req.active() != null) s.setActive(req.active());
        audit.log(me.getEmail(), "SKILL_UPDATED", s.getName() + (s.isActive() ? "" : " (deactivated)"));
        return SkillDto.from(skills.save(s));
    }
}
