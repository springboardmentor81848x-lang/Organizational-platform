package com.okgap.config;

import com.okgap.domain.*;
import com.okgap.repo.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Loads a small, realistic demo organisation into an empty database. Disable with SEED_DEMO_DATA=false. */
@Component
@ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true")
public class DataSeeder implements CommandLineRunner {
    static final String DEMO_PASSWORD = "Demo@1234";
    private final UserRepository users; private final DepartmentRepository depts; private final TeamRepository teams;
    private final JobRoleRepository jobRoles; private final SkillRepository skills; private final RoleSkillRequirementRepository reqs;
    private final EmployeeSkillRepository empSkills; private final PasswordEncoder encoder;
    private final Map<String, Skill> skillByName = new HashMap<>();

    public DataSeeder(UserRepository users, DepartmentRepository depts, TeamRepository teams, JobRoleRepository jobRoles,
                      SkillRepository skills, RoleSkillRequirementRepository reqs, EmployeeSkillRepository empSkills, PasswordEncoder encoder) {
        this.users = users; this.depts = depts; this.teams = teams; this.jobRoles = jobRoles;
        this.skills = skills; this.reqs = reqs; this.empSkills = empSkills; this.encoder = encoder;
    }

    @Override @Transactional
    public void run(String... args) {
        if (users.count() > 0) return;
        var eng = depts.save(new Department("Engineering"));
        var data = depts.save(new Department("Data & Analytics"));
        var people = depts.save(new Department("People Operations"));

        String[][] catalogue = {
            {"Java", "Programming", "Core language and the JVM ecosystem."},
            {"JavaScript", "Programming", "Modern JavaScript for web applications."},
            {"Spring Boot", "Backend", "Building REST services with Spring Boot."},
            {"REST API Design", "Backend", "Resource modelling, versioning and error handling."},
            {"SQL & PostgreSQL", "Data", "Querying, indexing and schema design."},
            {"Data Visualisation", "Data", "Communicating data with charts and dashboards."},
            {"React", "Frontend", "Component-based user interfaces."},
            {"Git & Code Review", "Engineering Practice", "Branching, pull requests and reviews."},
            {"Automated Testing", "Engineering Practice", "Unit, integration and UI testing."},
            {"Docker", "DevOps", "Containerising and running services."},
            {"Communication", "Professional", "Clear written and spoken communication."},
            {"Mentoring", "Professional", "Coaching colleagues towards their goals."},
            {"Competency Design", "People", "Defining skills, levels and role expectations."}};
        for (var c : catalogue) skillByName.put(c[0], skills.save(new Skill(c[0], c[1], c[2])));

        var backend = jobRoles.save(new JobRole("Backend Developer", eng));
        var frontend = jobRoles.save(new JobRole("Frontend Developer", eng));
        var analyst = jobRoles.save(new JobRole("Data Analyst", data));
        var hrGen = jobRoles.save(new JobRole("HR Generalist", people));
        require(backend, "Java:ADVANCED", "Spring Boot:ADVANCED", "REST API Design:ADVANCED", "SQL & PostgreSQL:INTERMEDIATE",
                "Automated Testing:INTERMEDIATE", "Docker:INTERMEDIATE", "Git & Code Review:INTERMEDIATE", "Communication:INTERMEDIATE");
        require(frontend, "JavaScript:ADVANCED", "React:ADVANCED", "REST API Design:INTERMEDIATE", "Automated Testing:INTERMEDIATE",
                "Git & Code Review:INTERMEDIATE", "Communication:INTERMEDIATE");
        require(analyst, "SQL & PostgreSQL:ADVANCED", "Data Visualisation:ADVANCED", "Communication:ADVANCED");
        require(hrGen, "Competency Design:ADVANCED", "Communication:ADVANCED", "Mentoring:INTERMEDIATE");

        var admin = user("admin@okgap.demo", "Arjun Rao", Role.ADMIN, people, null, null, "Platform Administrator");
        var hr = user("hr@okgap.demo", "Priya Nair", Role.HR, people, null, hrGen, "HR Specialist");
        var head = user("head@okgap.demo", "Kavya Reddy", Role.DEPT_HEAD, eng, null, null, "Head of Engineering");
        var manager = user("manager@okgap.demo", "Rohan Mehta", Role.MANAGER, eng, null, backend, "Engineering Team Lead");
        var dataManager = user("vikram@okgap.demo", "Vikram Shah", Role.MANAGER, data, null, analyst, "Analytics Lead");

        var platform = team("Platform", eng, manager);
        var web = team("Web Experience", eng, manager);
        var insights = team("Insights", data, dataManager);
        manager.setTeam(platform); dataManager.setTeam(insights);
        users.saveAll(List.of(manager, dataManager));

        var mentor = user("mentor@okgap.demo", "Sana Iyer", Role.MENTOR, eng, platform, backend, "Principal Engineer");
        var ananya = user("employee@okgap.demo", "Ananya Das", Role.EMPLOYEE, eng, platform, backend, "Software Engineer");
        var ravi = user("ravi@okgap.demo", "Ravi Kumar", Role.EMPLOYEE, eng, platform, backend, "Junior Software Engineer");
        var lakshmi = user("lakshmi@okgap.demo", "Lakshmi Menon", Role.EMPLOYEE, eng, web, frontend, "Frontend Engineer");
        var imran = user("imran@okgap.demo", "Imran Qureshi", Role.EMPLOYEE, eng, web, frontend, "Frontend Engineer");
        var divya = user("divya@okgap.demo", "Divya Pillai", Role.EMPLOYEE, data, insights, analyst, "Data Analyst");
        mentor.setYearsExperience(14); mentor.setBio("Happy to coach on API design, testing and growing into senior roles.");
        ananya.setYearsExperience(3); ananya.setEducation("B.Tech, Computer Science");
        users.saveAll(List.of(mentor, ananya));

        rate(mentor, "Java:EXPERT", "Spring Boot:EXPERT", "REST API Design:ADVANCED", "Mentoring:ADVANCED", "Automated Testing:ADVANCED", "Communication:ADVANCED");
        rate(manager, "Java:ADVANCED", "Communication:ADVANCED", "Mentoring:INTERMEDIATE");
        rate(ananya, "Java:INTERMEDIATE", "Spring Boot:INTERMEDIATE", "REST API Design:INTERMEDIATE", "SQL & PostgreSQL:INTERMEDIATE",
                "Git & Code Review:ADVANCED", "Communication:INTERMEDIATE", "Docker:BEGINNER");
        rate(ravi, "Java:BEGINNER", "Spring Boot:BEGINNER", "SQL & PostgreSQL:BEGINNER", "Git & Code Review:INTERMEDIATE");
        rate(lakshmi, "JavaScript:ADVANCED", "React:ADVANCED", "REST API Design:INTERMEDIATE", "Automated Testing:BEGINNER", "Git & Code Review:INTERMEDIATE");
        rate(imran, "JavaScript:INTERMEDIATE", "React:INTERMEDIATE", "Git & Code Review:INTERMEDIATE");
        rate(divya, "SQL & PostgreSQL:ADVANCED", "Data Visualisation:INTERMEDIATE", "Communication:INTERMEDIATE");

        // Evidence waiting for the manager's review, so the review workflow has something to act on.
        evidence(ananya, "Spring Boot", Proficiency.INTERMEDIATE, "Built and shipped the billing API for the Platform team (3 services, JWT secured).", 2);
        evidence(ravi, "Java", Proficiency.BEGINNER, "Completed the internal Java fundamentals programme with a 78% final score.", 5);
        evidence(lakshmi, "Automated Testing", Proficiency.BEGINNER, "Wrote the first React Testing Library suite for the design-system package.", 1);
    }

    private void require(JobRole job, String... pairs) {
        for (String p : pairs) {
            String[] x = p.split(":");
            var r = new RoleSkillRequirement();
            r.setJobRole(job); r.setSkill(skillByName.get(x[0])); r.setRequiredLevel(Proficiency.valueOf(x[1]));
            reqs.save(r);
        }
    }

    private void rate(User u, String... pairs) {
        for (String p : pairs) {
            String[] x = p.split(":");
            var e = new EmployeeSkill();
            e.setUser(u); e.setSkill(skillByName.get(x[0])); e.setLevel(Proficiency.valueOf(x[1]));
            empSkills.save(e);
        }
    }

    private void evidence(User u, String skill, Proficiency level, String text, int daysAgo) {
        var e = empSkills.findByUserIdAndSkillId(u.getId(), skillByName.get(skill).getId()).orElseGet(EmployeeSkill::new);
        e.setUser(u); e.setSkill(skillByName.get(skill)); e.setLevel(level); e.setEvidence(text);
        e.setReviewStatus(ReviewStatus.PENDING); e.setUpdatedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        empSkills.save(e);
    }

    private User user(String email, String name, Role role, Department d, Team t, JobRole j, String title) {
        var u = new User();
        u.setEmail(email); u.setFullName(name); u.setRole(role); u.setDepartment(d); u.setTeam(t); u.setJobRole(j);
        u.setJobTitle(title); u.setPasswordHash(encoder.encode(DEMO_PASSWORD));
        return users.save(u);
    }

    private Team team(String name, Department d, User manager) {
        var t = new Team(); t.setName(name); t.setDepartment(d); t.setManager(manager);
        return teams.save(t);
    }
}
