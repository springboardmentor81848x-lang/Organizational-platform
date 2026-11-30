package com.okgap.service;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.Dtos.SkillRow;
import java.util.*;
import org.springframework.stereotype.Service;

/** Builds a person's skill rows: rated skills plus every skill their job role requires. */
@Service
public class SkillRows {
    private final EmployeeSkillRepository empSkills;
    private final RoleSkillRequirementRepository reqs;

    public SkillRows(EmployeeSkillRepository empSkills, RoleSkillRequirementRepository reqs) {
        this.empSkills = empSkills; this.reqs = reqs;
    }

    public List<SkillRow> forUser(User u) {
        Map<Long, RoleSkillRequirement> required = new LinkedHashMap<>();
        if (u.getJobRole() != null) reqs.findByJobRoleId(u.getJobRole().getId()).forEach(r -> required.put(r.getSkill().getId(), r));
        List<SkillRow> out = new ArrayList<>();
        Set<Long> seen = new HashSet<>();
        for (EmployeeSkill es : empSkills.findByUserId(u.getId())) {
            seen.add(es.getSkill().getId());
            var r = required.get(es.getSkill().getId());
            out.add(new SkillRow(es.getId(), es.getSkill().getId(), es.getSkill().getName(), es.getSkill().getCategory(),
                    es.getLevel(), r == null ? null : r.getRequiredLevel(), es.getEvidence(), es.getReviewStatus(), es.getUpdatedAt(), true));
        }
        required.forEach((skillId, r) -> {
            if (!seen.contains(skillId)) {
                var s = r.getSkill();
                out.add(new SkillRow(null, s.getId(), s.getName(), s.getCategory(), Proficiency.UNAWARE,
                        r.getRequiredLevel(), null, ReviewStatus.NONE, null, false));
            }
        });
        out.sort(Comparator.comparing(SkillRow::skillName));
        return out;
    }

    public static double average(List<SkillRow> rows) {
        return rows.stream().filter(SkillRow::rated).mapToInt(r -> r.level().level()).average().orElse(0);
    }

    public static long belowRequired(List<SkillRow> rows) { return rows.stream().filter(r -> r.gap() > 0).count(); }
}
