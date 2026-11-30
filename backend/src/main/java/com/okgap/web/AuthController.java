package com.okgap.web;

import com.okgap.domain.*;
import com.okgap.repo.*;
import com.okgap.security.JwtService;
import com.okgap.service.*;
import com.okgap.service.Dtos.UserDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    record LoginReq(@Email @NotBlank String email, @NotBlank String password) {}
    record ForgotReq(@Email @NotBlank String email) {}
    record ResetReq(@NotBlank String token, @Size(min = 8, message = "must be at least 8 characters") String password) {}
    record AuthRes(String token, UserDto user) {}

    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AuditService audit;
    private final ObjectProvider<JavaMailSender> mail;
    private final String frontend;

    public AuthController(UserRepository users, PasswordResetTokenRepository tokens, PasswordEncoder encoder,
                          JwtService jwt, AuditService audit, ObjectProvider<JavaMailSender> mail,
                          @Value("${app.frontend-url}") String frontend) {
        this.users = users; this.tokens = tokens; this.encoder = encoder; this.jwt = jwt;
        this.audit = audit; this.mail = mail; this.frontend = frontend;
    }

    @PostMapping("/login")
    AuthRes login(@Valid @RequestBody LoginReq req) {
        var user = users.findByEmailIgnoreCase(req.email()).orElse(null);
        if (user == null || !user.isActive() || user.getPasswordHash() == null
                || !encoder.matches(req.password(), user.getPasswordHash())) {
            audit.log(req.email(), "LOGIN_FAILED", "Incorrect credentials or inactive account");
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password.");
        }
        audit.log(user.getEmail(), "LOGIN", "Signed in");
        return new AuthRes(jwt.issue(user), UserDto.from(user));
    }

    @GetMapping("/me")
    UserDto me(@AuthenticationPrincipal User me) { return UserDto.from(me); }

    /** Always answers the same way so the endpoint cannot be used to discover which emails exist. */
    @PostMapping("/forgot")
    Map<String, String> forgot(@Valid @RequestBody ForgotReq req) {
        users.findByEmailIgnoreCase(req.email()).filter(User::isActive).ifPresent(u -> {
            var t = new PasswordResetToken();
            t.setToken(UUID.randomUUID().toString()); t.setUser(u);
            t.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
            tokens.save(t);
            String link = frontend + "/reset-password?token=" + t.getToken();
            var sender = mail.getIfAvailable();
            if (sender != null) {
                var m = new SimpleMailMessage();
                m.setTo(u.getEmail()); m.setSubject("Reset your password");
                m.setText("Use this link within 30 minutes to choose a new password:\n" + link);
                sender.send(m);
            } else {
                log.warn("Mail is not configured (MAIL_HOST). Password reset link for {}: {}", u.getEmail(), link);
            }
            audit.log(u.getEmail(), "PASSWORD_RESET_REQUESTED", "Reset link issued");
        });
        return Map.of("message", "If that email has an account, a reset link is on its way.");
    }

    @PostMapping("/reset")
    Map<String, String> reset(@Valid @RequestBody ResetReq req) {
        var t = tokens.findByToken(req.token()).filter(x -> !x.isUsed() && x.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> ApiException.bad("This reset link is invalid or has expired. Request a new one."));
        t.getUser().setPasswordHash(encoder.encode(req.password()));
        t.setUsed(true);
        users.save(t.getUser()); tokens.save(t);
        audit.log(t.getUser().getEmail(), "PASSWORD_RESET", "Password changed");
        return Map.of("message", "Password updated. You can sign in now.");
    }
}
