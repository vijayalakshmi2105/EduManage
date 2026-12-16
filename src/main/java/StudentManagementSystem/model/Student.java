
package StudentManagementSystem.model;

import java.math.BigDecimal;

public class Student {

    private Long registerNo;
    private String name;
    private Integer age;
    private String gender;
    private String department;
    private Integer academicYear;
    private String email;
    private BigDecimal cgpa;
    private String phoneNumber;
    private BigDecimal attendancePercent;
    private Integer arrearsCount;

    public Long getRegisterNo() {
        return registerNo;
    }

    public void setRegisterNo(Long registerNo) {
        this.registerNo = registerNo;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Integer getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(Integer academicYear) {
        this.academicYear = academicYear;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public BigDecimal getCgpa() {
        return cgpa;
    }

    public void setCgpa(BigDecimal cgpa) {
        this.cgpa = cgpa;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public BigDecimal getAttendancePercent() {
        return attendancePercent;
    }

    public void setAttendancePercent(BigDecimal attendancePercent) {
        this.attendancePercent = attendancePercent;
    }

    public Integer getArrearsCount() {
        return arrearsCount;
    }

    public void setArrearsCount(Integer arrearsCount) {
        this.arrearsCount = arrearsCount;
    }
}
