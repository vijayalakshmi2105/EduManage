
package StudentManagementSystem.repository;

import StudentManagementSystem.model.Student;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class StudentRepository {

    private final JdbcTemplate jdbcTemplate;

    public StudentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Student> studentRowMapper = (rs, rowNum) -> {
        Student student = new Student();

        student.setRegisterNo(rs.getLong("REGISTER_NO"));
        student.setName(rs.getString("NAME"));
        student.setAge(rs.getInt("AGE"));
        student.setGender(rs.getString("GENDER"));
        student.setDepartment(rs.getString("DEPARTMENT"));
        student.setAcademicYear(rs.getInt("ACADEMIC_YEAR"));
        student.setEmail(rs.getString("EMAIL"));
        student.setCgpa(rs.getBigDecimal("CGPA"));
        student.setPhoneNumber(rs.getString("PHONE_NUMBER"));
        student.setAttendancePercent(rs.getBigDecimal("ATTENDANCE_PERCENT"));
        student.setArrearsCount(rs.getObject("ARREARS_COUNT", Integer.class));

        return student;
    };

    public int addStudent(Student student) {

        String sql = """
                INSERT INTO STUDENTS
                (REGISTER_NO, NAME, AGE, GENDER, DEPARTMENT,
                ACADEMIC_YEAR, EMAIL, CGPA, PHONE_NUMBER,
                ATTENDANCE_PERCENT, ARREARS_COUNT)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;

        return jdbcTemplate.update(sql,
                student.getRegisterNo(),
                student.getName(),
                student.getAge(),
                student.getGender(),
                student.getDepartment(),
                student.getAcademicYear(),
                student.getEmail(),
                student.getCgpa(),
                student.getPhoneNumber(),
                student.getAttendancePercent(),
                student.getArrearsCount());
    }

    public List<Student> getAllStudents() {

        String sql = "SELECT * FROM STUDENTS ORDER BY REGISTER_NO";

        return jdbcTemplate.query(sql, studentRowMapper);
    }

    public Student getStudentByRegisterNo(Long registerNo) {

        String sql = "SELECT * FROM STUDENTS WHERE REGISTER_NO = ?";

        List<Student> students = jdbcTemplate.query(
                sql, studentRowMapper, registerNo);

        return students.isEmpty() ? null : students.get(0);
    }

    public int updateStudent(Long registerNo, Student student) {

        String sql = """
                UPDATE STUDENTS SET
                NAME = ?, AGE = ?, GENDER = ?,
                DEPARTMENT = ?, ACADEMIC_YEAR = ?,
                EMAIL = ?, CGPA = ?, PHONE_NUMBER = ?,
                ATTENDANCE_PERCENT = ?, ARREARS_COUNT = ?
                WHERE REGISTER_NO = ?
                """;

        return jdbcTemplate.update(sql,
                student.getName(),
                student.getAge(),
                student.getGender(),
                student.getDepartment(),
                student.getAcademicYear(),
                student.getEmail(),
                student.getCgpa(),
                student.getPhoneNumber(),
                student.getAttendancePercent(),
                student.getArrearsCount(),
                registerNo);
    }

    public int deleteStudent(Long registerNo) {

        String sql = "DELETE FROM STUDENTS WHERE REGISTER_NO = ?";

        return jdbcTemplate.update(sql, registerNo);
    }
}
