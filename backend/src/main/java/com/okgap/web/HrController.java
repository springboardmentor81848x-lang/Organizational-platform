package com.okgap.web;

import com.okgap.repo.UserRepository;
import com.okgap.service.Dtos.UserDto;
import java.util.Comparator;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hr")
@PreAuthorize("hasRole('HR')")
public class HrController {
    private final UserRepository users;
    public HrController(UserRepository users) { this.users = users; }

    /** Employee directory: profile and organisation fields only. No assessments, evidence or messages. */
    @GetMapping("/directory")
    List<UserDto> directory() { return users.findAll().stream().map(UserDto::from).sorted(Comparator.comparing(UserDto::fullName)).toList(); }
}
