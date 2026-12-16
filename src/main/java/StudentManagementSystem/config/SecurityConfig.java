
package StudentManagementSystem.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                    "/login",
                    "/login.html",
                    "/api/auth/csrf",
                    "/style.css",
                    "/favicon.ico"
                ).permitAll()

                .requestMatchers(
                    "/api/users",
                    "/api/users/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/students",
                    "/api/students/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/api/students",
                    "/api/students/**"
                ).hasAnyRole("ADMIN", "FACULTY")

                .anyRequest()
                .hasAnyRole("ADMIN", "FACULTY")
            )

            .formLogin(form -> form

                .loginPage("/login.html")

                .loginProcessingUrl("/login")

                .defaultSuccessUrl("/", true)

                .failureUrl("/login.html?error")

                .permitAll()
            )

            .logout(logout -> logout

                .logoutUrl("/logout")

                .logoutSuccessUrl("/login.html?logout")

                .invalidateHttpSession(true)

                .clearAuthentication(true)

                .deleteCookies("JSESSIONID")

                .permitAll()
            );

        return http.build();
    }
}
