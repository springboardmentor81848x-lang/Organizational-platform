package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.service.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Department Head: aggregates for their own department. No individual assessment detail is returned. */
@RestController
@RequestMapping("/api/dept")
@PreAuthorize("hasRole('DEPT_HEAD')")
public class DeptController {
    record TeamInfo(Long id, String name, String manager, int members) {}
    record Overview(String department, int headcount, List<TeamInfo> teams, Map<String, Long> byJobRole) {}
    record MatrixRow(Long skillId, String skill, String category, double avgCurrent, double avgRequired, int membersRequired, int membersBelow) {
        public double gap() { return Math.max(0, avgRequired - avgCurrent); }
    }

    private final UserRepository users;
    private final TeamRepository teams;
    private final SkillRows rows;
    public DeptController(UserRepository users, TeamRepository teams, SkillRows rows) { this.users = users; this.teams = teams; this.rows = rows; }

    private List<User> members(User head) {
        if (head.getDepartment() == null) return List.of();
        return users.findByDepartmentId(head.getDepartment().getId()).stream().filter(User::isActive).toList();
    }

    @GetMapping("/overview")
    Overview overview(@AuthenticationPrincipal User me) {
        var members = members(me);
        var teamList = me.getDepartment() == null ? List.<Team>of() : teams.findByDepartmentId(me.getDepartment().getId());
        var infos = teamList.stream().map(t -> new TeamInfo(t.getId(), t.getName(), t.getManager() == null ? null : t.getManager().getFullName(),
                (int) members.stream().filter(u -> u.getTeam() != null && u.getTeam().getId().equals(t.getId())).count())).toList();
        Map<String, Long> byRole = members.stream().collect(Collectors.groupingBy(
                u -> u.getJobRole() == null ? "Unassigned" : u.getJobRole().getName(), TreeMap::new, Collectors.counting()));
        return new Overview(me.getDepartment() == null ? "No department" : me.getDepartment().getName(), members.size(), infos, byRole);
    }

    /** Average current vs required level per skill, across members whose job role requires that skill. */
    @GetMapping("/skill-matrix")
    List<MatrixRow> matrix(@AuthenticationPrincipal User me) {
        record Acc(String name, String cat, List<Integer> cur, List<Integer> req) {}
        Map<Long, Acc> acc = new LinkedHashMap<>();
        for (User u : members(me)) {
            for (var r : rows.forUser(u)) {
                if (r.requiredLevel() == null) continue;
                var a = acc.computeIfAbsent(r.skillId(), k -> new Acc(r.skillName(), r.category(), new ArrayList<>(), new ArrayList<>()));
                a.cur().add(r.level().level()); a.req().add(r.requiredLevel().level());
            }
        }
        List<MatrixRow> out = new ArrayList<>();
        acc.forEach((id, a) -> {
            int below = 0;
            for (int i = 0; i < a.cur().size(); i++) if (a.cur().get(i) < a.req().get(i)) below++;
            out.add(new MatrixRow(id, a.name(), a.cat(), a.cur().stream().mapToInt(i -> i).average().orElse(0),
                    a.req().stream().mapToInt(i -> i).average().orElse(0), a.req().size(), below));
        });
        out.sort(Comparator.comparingDouble(MatrixRow::gap).reversed());
        return out;
    }
}
