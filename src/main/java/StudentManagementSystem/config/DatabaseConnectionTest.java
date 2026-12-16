
package StudentManagementSystem.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DatabaseConnectionTest {

    @Bean
    public CommandLineRunner testDatabase(JdbcTemplate jdbcTemplate) {
        return args -> {
            String result = jdbcTemplate.queryForObject(
                    "SELECT 'Oracle Connected Successfully!' FROM DUAL",
                    String.class);

            System.out.println(result);
        };
    }
}
