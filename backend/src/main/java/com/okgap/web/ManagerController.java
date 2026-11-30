package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import com.okgap.service.TeamService.MemberSummary;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Team Lead / Manager. All data is limited to employees on teams the manager is assigned to. */
@RestController
@RequestMapping("/api/manager")
@PreAuthorize("hasRole('MANAGER')")
public class ManagerController {
    record ReviewDecision(boolean approve) {}
    record InventorySkill(Long id, String name, String category) {}
    record InventoryMember(Long id, String fullName, Map<Long, Proficiency> levels, Map<Long, Proficiency> required) {}
    record Inventory(List<InventorySkill> skills, List<InventoryMember> members) {}
    record ReviewItem(Long recordId, Long userId, String employee, String skillName, Proficiency level, String evidence, Instant updatedAt) {}

    private final TeamService team;
    private final EmployeeSkillRepository empSkills;
    private final SkillRows rows;
    private final AuditService audit;

    public ManagerController(TeamService team, EmployeeSkillRepository empSkills, SkillRows rows, AuditService audit) {
        this.team = team; this.empSkills = empSkills; this.rows = rows; this.audit = audit;
    }

    @GetMapping("/team")
    List<MemberSummary> myTeam(@AuthenticationPrincipal User me) { return team.summaries(me); }

    @GetMapping("/inventory")
    Inventory inventory(@AuthenticationPrincipal User me) {
        Map<Long, InventorySkill> skills = new TreeMap<>();
        List<InventoryMember> members = new ArrayList<>();
        for (User u : team.members(me)) {
            Map<Long, Proficiency> levels = new HashMap<>(), required = new HashMap<>();
            for (var r : rows.forUser(u)) {
                skills.putIfAbsent(r.skillId(), new InventorySkill(r.skillId(), r.skillName(), r.category()));
                levels.put(r.skillId(), r.level());
                if (r.requiredLevel() != null) required.put(r.skillId(), r.requiredLevel());
            }
            members.add(new InventoryMember(u.getId(), u.getFullName(), levels, required));
        }
        var sorted = skills.values().stream().sorted(Comparator.comparing(InventorySkill::category).thenComparing(InventorySkill::name)).toList();
        return new Inventory(sorted, members);
    }

    @GetMapping("/reviews")
    List<ReviewItem> reviews(@AuthenticationPrincipal User me) {
        var ids = team.members(me).stream().map(User::getId).toList();
        if (ids.isEmpty()) return List.of();
        return empSkills.findByUserIdInAndReviewStatus(ids, ReviewStatus.PENDING).stream()
                .map(e -> new ReviewItem(e.getId(), e.getUser().getId(), e.getUser().getFullName(), e.getSkill().getName(), e.getLevel(), e.getEvidence(), e.getUpdatedAt()))
                .sorted(Comparator.comparing(ReviewItem::updatedAt)).toList();
    }

    @PostMapping("/reviews/{recordId}")
    Map<String, String> decide(@PathVariable Long recordId, @RequestBody ReviewDecision d, @AuthenticationPrincipal User me) {
        var e = empSkills.findById(recordId).orElseThrow(() -> ApiException.notFound("Skill entry"));
        boolean onMyTeam = team.members(me).stream().anyMatch(u -> u.getId().equals(e.getUser().getId()));
        if (!onMyTeam) throw new ApiException(HttpStatus.FORBIDDEN, "That employee is not on your team.");
        if (e.getReviewStatus() != ReviewStatus.PENDING) throw ApiException.bad("This entry has already been reviewed.");
        e.setReviewStatus(d.approve() ? ReviewStatus.APPROVED : ReviewStatus.REJECTED);
        empSkills.save(e);
        audit.log(me.getEmail(), d.approve() ? "EVIDENCE_APPROVED" : "EVIDENCE_REJECTED", e.getUser().getEmail() + " / " + e.getSkill().getName());
        return Map.of("status", e.getReviewStatus().name());
    }
}
