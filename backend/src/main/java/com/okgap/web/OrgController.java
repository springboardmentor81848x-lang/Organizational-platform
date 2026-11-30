package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import java.util.Comparator;
import java.util.List;
import org.springframework.web.bind.annotation.*;

/** Read-only organisation structure used by forms. Contains no personal data beyond a manager's name. */
@RestController
@RequestMapping("/api/org")
public class OrgController {
    record DeptDto(Long id, String name) {}
    record TeamDto(Long id, String name, Long departmentId, String departmentName, Long managerId, String managerName, int members) {}

    private final DepartmentRepository depts;
    private final TeamRepository teams;
    private final UserRepository users;
    public OrgController(DepartmentRepository depts, TeamRepository teams, UserRepository users) {
        this.depts = depts; this.teams = teams; this.users = users;
    }

    @GetMapping("/departments")
    List<DeptDto> departments() { return depts.findAll().stream().map(d -> new DeptDto(d.getId(), d.getName())).sorted(Comparator.comparing(DeptDto::name)).toList(); }

    @GetMapping("/teams")
    List<TeamDto> teams() {
        return teams.findAll().stream().map(t -> new TeamDto(t.getId(), t.getName(), t.getDepartment().getId(), t.getDepartment().getName(),
                t.getManager() == null ? null : t.getManager().getId(), t.getManager() == null ? null : t.getManager().getFullName(),
                users.findByTeamId(t.getId()).size())).sorted(Comparator.comparing(TeamDto::name)).toList();
    }
}
