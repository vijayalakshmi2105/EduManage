
package StudentManagementSystem.repository;

import StudentManagementSystem.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<User> userRowMapper = (rs, rowNum) -> {

        User user = new User();

        user.setUserId(rs.getLong("USER_ID"));
        user.setFullName(rs.getString("FULL_NAME"));
        user.setUsername(rs.getString("USERNAME"));
        user.setPasswordHash(rs.getString("PASSWORD_HASH"));
        user.setRole(rs.getString("ROLE"));
        user.setEnabled(rs.getInt("ENABLED") == 1);

        user.setCreatedAt(
            rs.getTimestamp("CREATED_AT").toLocalDateTime()
        );

        return user;
    };

    public Optional<User> findByUsername(String username) {

        String sql = "SELECT * FROM USERS WHERE USERNAME = ?";

        List<User> users = jdbcTemplate.query(
            sql, userRowMapper, username
        );

        return users.stream().findFirst();
    }

    public boolean existsByUsername(String username) {

        String sql =
            "SELECT COUNT(*) FROM USERS WHERE USERNAME = ?";

        Integer count = jdbcTemplate.queryForObject(
            sql, Integer.class, username
        );

        return count != null && count > 0;
    }

    public int createUser(User user) {

        String sql = """
            INSERT INTO USERS
            (FULL_NAME, USERNAME, PASSWORD_HASH, ROLE, ENABLED)
            VALUES (?, ?, ?, ?, ?)
            """;

        return jdbcTemplate.update(
            sql,
            user.getFullName(),
            user.getUsername(),
            user.getPasswordHash(),
            user.getRole(),
            user.isEnabled() ? 1 : 0
        );
    }
}
