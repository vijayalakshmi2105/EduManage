
package StudentManagementSystem.controller;

import StudentManagementSystem.model.Student;
import StudentManagementSystem.service.StudentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @GetMapping("/{registerNo}")
    public Student getStudentByRegisterNo(
            @PathVariable("registerNo") Long registerNo) {

        return studentService.getStudentByRegisterNo(registerNo);
    }

    @PostMapping
    public ResponseEntity<String> addStudent(
            @RequestBody Student student) {

        studentService.addStudent(student);

        return ResponseEntity
                .created(URI.create("/api/students/"
                        + student.getRegisterNo()))
                .body("Student added successfully");
    }

    @PutMapping("/{registerNo}")
    public ResponseEntity<String> updateStudent(
            @PathVariable("registerNo") Long registerNo,
            @RequestBody Student student) {

        studentService.updateStudent(registerNo, student);

        return ResponseEntity.ok(
                "Student updated successfully");
    }

    @DeleteMapping("/{registerNo}")
    public ResponseEntity<Void> deleteStudent(
            @PathVariable("registerNo") Long registerNo) {

        studentService.deleteStudent(registerNo);

        return ResponseEntity.noContent().build();
    }


@PostMapping("/bulk")
public ResponseEntity<Map<String, Object>> addStudents(
        @RequestBody List<Student> students) {

    int count = studentService.addStudents(students);

    return ResponseEntity.status(201).body(Map.of(
            "imported", count,
            "message", "Students imported successfully"
    ));
}

@ExceptionHandler(StudentService.BulkImportException.class)
public ResponseEntity<Map<String, Object>> handleBulkImport(
        StudentService.BulkImportException ex) {

    return ResponseEntity.status(ex.getStatus()).body(Map.of(
            "status", ex.getStatus(),
            "message", ex.getMessage()
    ));
}
}

