
package StudentManagementSystem.service;

import StudentManagementSystem.model.Student;
import StudentManagementSystem.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public void addStudent(Student student) {
        if (student == null || student.getRegisterNo() == null
                || student.getRegisterNo() <= 0
                || student.getRegisterNo() > 9999999999L) {
            throw new IllegalArgumentException("Invalid register number");
        }

        validateStudent(student);
        studentRepository.addStudent(student);
    }

    public List<Student> getAllStudents() {
        return studentRepository.getAllStudents();
    }

    public Student getStudentByRegisterNo(Long registerNo) {
        Student student = studentRepository.getStudentByRegisterNo(registerNo);

        if (student == null) {
            throw new NoSuchElementException("Student not found");
        }

        return student;
    }

    public void updateStudent(Long registerNo, Student student) {
        validateStudent(student);

        if (student.getRegisterNo() != null
                && !student.getRegisterNo().equals(registerNo)) {
            throw new IllegalArgumentException(
                    "Register number cannot be changed");
        }

        int rows = studentRepository.updateStudent(registerNo, student);

        if (rows == 0) {
            throw new NoSuchElementException("Student not found");
        }
    }

    public void deleteStudent(Long registerNo) {
        int rows = studentRepository.deleteStudent(registerNo);

        if (rows == 0) {
            throw new NoSuchElementException("Student not found");
        }
    }

    private void validateStudent(Student student) {

        if (student == null) {
            throw new IllegalArgumentException("Student data is required");
        }

        if (student.getName() == null || student.getName().isBlank()
                || student.getName().length() > 50) {
            throw new IllegalArgumentException("Invalid student name");
        }

        if (student.getAge() == null || student.getAge() <= 0) {
            throw new IllegalArgumentException("Invalid age");
        }

        if (student.getGender() == null
                || student.getGender().isBlank()
                || student.getGender().length() != 1) {
            throw new IllegalArgumentException("Invalid gender");
        }

        if (student.getDepartment() == null
                || student.getDepartment().isBlank()
                || student.getDepartment().length() > 50) {
            throw new IllegalArgumentException("Invalid department");
        }

        if (student.getAcademicYear() == null
                || student.getAcademicYear() <= 0) {
            throw new IllegalArgumentException("Invalid academic year");
        }

        if (student.getEmail() == null
                || student.getEmail().length() > 100
                || !student.getEmail().matches(
                        "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Invalid email address");
        }

        if (student.getPhoneNumber() == null
                || !student.getPhoneNumber().matches("[0-9]{10}")) {
            throw new IllegalArgumentException(
                    "Phone number must contain 10 digits");
        }

        if (student.getCgpa() == null
                || student.getCgpa().compareTo(BigDecimal.ZERO) < 0
                || student.getCgpa().compareTo(BigDecimal.TEN) > 0) {
            throw new IllegalArgumentException(
                    "CGPA must be between 0 and 10");
        }

        if (student.getAttendancePercent() == null
                || student.getAttendancePercent()
                        .compareTo(BigDecimal.ZERO) < 0
                || student.getAttendancePercent()
                        .compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new IllegalArgumentException(
                    "Attendance must be between 0 and 100");
        }

        if (student.getArrearsCount() != null
                && (student.getArrearsCount() < 0
                        || student.getArrearsCount() > 99)) {
            throw new IllegalArgumentException("Invalid arrears count");
        }
    }

    @Transactional
    public int addStudents(List<Student> students) {

        if (students == null || students.isEmpty()) {
            throw new IllegalArgumentException(
                    "No student records provided");
        }

        if (students.size() > 500) {
            throw new IllegalArgumentException(
                    "Maximum 500 students per import");
        }

        for (int i = 0; i < students.size(); i++) {

            int row = i + 1;

            try {
                addStudent(students.get(i));

            } catch (DuplicateKeyException ex) {

                throw new BulkImportException(
                        409,
                        "Student " + row +
                                ": Register number or phone number already exists");

            } catch (DataIntegrityViolationException ex) {

                throw new BulkImportException(
                        400,
                        "Student " + row +
                                ": Details violate database constraints");

            } catch (IllegalArgumentException ex) {

                throw new BulkImportException(
                        400,
                        "Student " + row + ": " + ex.getMessage());
            }
        }

        return students.size();
    }

    public static class BulkImportException extends RuntimeException {

        private final int status;

        public BulkImportException(int status, String message) {
            super(message);
            this.status = status;
        }

        public int getStatus() {
            return status;
        }
    }
}
