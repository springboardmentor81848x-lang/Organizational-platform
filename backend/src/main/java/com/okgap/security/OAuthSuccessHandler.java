package com.okgap.security;

import com.okgap.repo.UserRepository;
import com.okgap.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

/** Google sign-in only works for accounts an administrator has already created. */
@Component
public class OAuthSuccessHandler implements AuthenticationSuccessHandler {
    private final UserRepository users;
    private final JwtService jwt;
    private final AuditService audit;
    private final String frontend;

    public OAuthSuccessHandler(UserRepository users, JwtService jwt, AuditService audit,
                               @Value("${app.frontend-url}") String frontend) {
        this.users = users; this.jwt = jwt; this.audit = audit; this.frontend = frontend;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest req, HttpServletResponse res, Authentication auth)
            throws IOException {
        String email = ((OAuth2User) auth.getPrincipal()).getAttribute("email");
        var user = email == null ? null : users.findByEmailIgnoreCase(email).filter(u -> u.isActive()).orElse(null);
        if (user == null) {
            audit.log(email, "LOGIN_FAILED", "Google sign-in without an active account");
            res.sendRedirect(frontend + "/login?error=no-account");
            return;
        }
        audit.log(user.getEmail(), "LOGIN_GOOGLE", "Signed in with Google");
        res.sendRedirect(frontend + "/oauth/callback?token=" + URLEncoder.encode(jwt.issue(user), StandardCharsets.UTF_8));
    }
}
