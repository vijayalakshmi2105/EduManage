
package StudentManagementSystem.config;

import StudentManagementSystem.model.User;
import StudentManagementSystem.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
public class UserInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        createAccount(
                "Administrator",
                "admin",
                System.getenv("EDUMANAGE_ADMIN_PASSWORD"),
                "ADMIN"
        );

        createAccount(
                "Faculty Member",
                "faculty",
                System.getenv("EDUMANAGE_FACULTY_PASSWORD"),
                "FACULTY"
        );
    }

    private void createAccount(
            String fullName,
            String username,
            String password,
            String role) {

        if (userRepository.existsByUsername(username)) {
            return;
        }

        if (password == null || password.isBlank()) {

            System.out.println(
                    "Account setup skipped: " + username
            );

            return;
        }

        if (password.length() < 12 ||
                password.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new IllegalArgumentException(
                    "Invalid password length for " + username
            );
        }

        User user = new User();

        user.setFullName(fullName);
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setEnabled(true);

        userRepository.createUser(user);

        System.out.println(
                role + " ACCOUNT CREATED SUCCESSFULLY"
        );
    }
}
