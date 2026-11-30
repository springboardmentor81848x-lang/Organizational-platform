package com.okgap;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Backend permission checks for the Doc B demo list (roles, team scoping, evidence review). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AccessControlTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String token(String email, String password) throws Exception {
        var body = json.writeValueAsString(java.util.Map.of("email", email, "password", password));
        var res = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return json.readTree(res).get("token").asText();
    }

    private String bearer(String email) throws Exception { return "Bearer " + token(email, "Demo@1234"); }

    @Test void anonymousRequestsAreRejected() throws Exception {
        mvc.perform(get("/api/profile")).andExpect(status().isUnauthorized());
    }

    @Test void wrongPasswordIsRejected() throws Exception {
        var body = json.writeValueAsString(java.util.Map.of("email", "employee@okgap.demo", "password", "nope"));
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isUnauthorized());
    }

    @Test void employeeCannotUseAdminHrOrManagerEndpoints() throws Exception {
        String t = bearer("employee@okgap.demo");
        mvc.perform(get("/api/admin/users").header("Authorization", t)).andExpect(status().isForbidden());
        mvc.perform(get("/api/hr/directory").header("Authorization", t)).andExpect(status().isForbidden());
        mvc.perform(get("/api/manager/team").header("Authorization", t)).andExpect(status().isForbidden());
        mvc.perform(get("/api/dashboard/hr").header("Authorization", t)).andExpect(status().isForbidden());
    }

    @Test void managerSeesOnlyAssignedTeam() throws Exception {
        mvc.perform(get("/api/manager/team").header("Authorization", bearer("manager@okgap.demo")))
                .andExpect(status().isOk()).andExpect(jsonPath("$[*].fullName", hasItem("Ananya Das")))
                .andExpect(jsonPath("$[*].fullName", not(hasItem("Divya Pillai"))));
    }

    @Test void managerCannotReviewEvidenceOutsideTheirTeam() throws Exception {
        // Vikram manages Insights; Ananya's pending evidence belongs to Rohan's team.
        String vikram = bearer("vikram@okgap.demo");
        var reviews = mvc.perform(get("/api/manager/reviews").header("Authorization", bearer("manager@okgap.demo")))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(reviews).get(0).get("recordId").asLong();
        mvc.perform(post("/api/manager/reviews/" + id).header("Authorization", vikram)
                .contentType(MediaType.APPLICATION_JSON).content("{\"approve\":true}")).andExpect(status().isForbidden());
    }

    @Test void onlyHrCanChangeRoleRequirements() throws Exception {
        mvc.perform(put("/api/job-roles/1/requirements/1").header("Authorization", bearer("manager@okgap.demo"))
                .contentType(MediaType.APPLICATION_JSON).content("{\"level\":\"EXPERT\"}")).andExpect(status().isForbidden());
        mvc.perform(put("/api/job-roles/1/requirements/1").header("Authorization", bearer("hr@okgap.demo"))
                .contentType(MediaType.APPLICATION_JSON).content("{\"level\":\"EXPERT\"}")).andExpect(status().isOk());
    }

    @Test void deactivatedUserCannotSignIn() throws Exception {
        String admin = bearer("admin@okgap.demo");
        var users = json.readTree(mvc.perform(get("/api/admin/users").header("Authorization", admin)).andReturn().getResponse().getContentAsString());
        for (var u : users) if (u.get("email").asText().equals("imran@okgap.demo")) {
            var body = json.writeValueAsString(java.util.Map.of("fullName", u.get("fullName").asText(), "role", "EMPLOYEE", "active", false));
            mvc.perform(put("/api/admin/users/" + u.get("id").asLong()).header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
        }
        var login = json.writeValueAsString(java.util.Map.of("email", "imran@okgap.demo", "password", "Demo@1234"));
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(login)).andExpect(status().isUnauthorized());
    }
}
