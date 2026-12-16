# EduManage — Student Management System

EduManage is a full-stack academic management application designed to simplify student registration, record management, academic monitoring and performance analysis.

Built using Java, Spring Boot and Oracle SQL, the application provides a centralized academic workspace with role-based access control.

# Features

### Student Management
- Add, view, update and delete student records.
- Bulk student registration through CSV import.
- Unique registration number and phone number validation.
- Advanced search, filtering and sorting.
- Student record export in CSV format.

### Academic Monitoring
- Identify students with attendance below 75%.
- Monitor students with academic arrears.
- Identify students below a configurable CGPA threshold.
- Analyze department-wise student strength.
- Visualize academic performance through dashboard charts.

### Authentication and Security
- Admin and Faculty login.
- Role-based access control using Spring Security.
- BCrypt password hashing.
- CSRF protection.
- Session-based authentication and logout.
- Environment-based database credential configuration.

### Technology Stack

| Layer | Technology |
|---|---|
| Programming Language | Java 21 |
| Backend | Spring Boot |
| Frontend | HTML5, CSS3, JavaScript |
| Database | Oracle SQL |
| Database Connectivity | JDBC, JdbcTemplate |
| Security | Spring Security, BCrypt |
| Connection Pooling | HikariCP |
| Build Tool | Maven |
| Version Control | GitHub |
| Development Environment | VS Code |

### System Architecture

```text
Frontend (HTML, CSS, JavaScript)
              |
         REST APIs
              |
       Spring Security
              |
       Controller Layer
              |
        Service Layer
              |
       Repository Layer
              |
       JDBC / HikariCP
              |
        Oracle Database
```

The application follows a layered architecture to separate business logic, database operations and request handling.

### Project Structure

```text
EduManage/
├── database/
│   ├── schema.sql
│   └── export_schema.sql
├── src/
│   ├── main/
│   │   ├── java/StudentManagementSystem/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── exception/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── StudentManagementSystemApplication.java
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── index.html
│   │       │   ├── login.html
│   │       │   ├── style.css
│   │       │   └── script.js
│   │       └── application.properties
│   └── test/
├── .mvn/
├── .gitignore
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

### Database Design

### STUDENTS

| Attribute | Description |
|---|---|
| REGISTER_NO | Primary key |
| NAME | Student name |
| AGE | Student age |
| GENDER | Gender |
| DEPARTMENT | Academic department |
| ACADEMIC_YEAR | Current academic year |
| EMAIL | Email address |
| CGPA | Academic CGPA |
| PHONE_NUMBER | Unique phone number |
| ATTENDANCE_PERCENT | Attendance percentage |
| ARREARS_COUNT | Number of arrears |

### USERS

| Attribute | Description |
|---|---|
| USER_ID | Primary key |
| FULL_NAME | User's full name |
| USERNAME | Unique login username |
| PASSWORD_HASH | BCrypt-hashed password |
| ROLE | ADMIN or FACULTY |
| ENABLED | Account status |
| CREATED_AT | Account creation timestamp |

Database constraints ensure data integrity. Oracle sequences and triggers are used for automatic user ID generation.

### Role-Based Access Control

| Feature | Admin | Faculty |
|---|---|---|
| View students | yes | yes |
| Add students | yes | yes |
| Edit students | yes | yes |
| Delete students | yes | no |
| Bulk CSV import | yes | yes |
| Academic monitoring | yes | yes |
| Export reports | yes | yes |

Authorization is enforced at the backend using Spring Security, rather than relying solely on frontend restrictions.

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/students | Retrieve all students |
| GET | /api/students/{registerNo} | Retrieve a student |
| POST | /api/students | Register a student |
| PUT | /api/students/{registerNo} | Update student details |
| DELETE | /api/students/{registerNo} | Delete a student |
| POST | /api/students/bulk | Register multiple students |
| GET | /api/auth/me | Retrieve authenticated user |
| GET | /api/auth/csrf | Retrieve CSRF token |
| POST | /login | Authenticate user |
| POST | /logout | End user session |

Student modification requests require authentication and a valid CSRF token. Student deletion is restricted to administrators.

### Getting Started

### Prerequisites

- Java JDK 21
- Oracle Database
- Oracle SQL*Plus or SQL Developer

The Maven Wrapper is included in the repository.

### 1. Download the project

Clone the repository or download it as a ZIP file and extract it.

### 2. Set up the database

Connect to a fresh Oracle database schema and execute the `database/schema.sql` script using SQL*Plus or a compatible SQL client.

This creates the required tables, constraints, sequence and trigger.

### 3. Configure environment variables

Open PowerShell in the project root and configure your Oracle connection:

```powershell
$env:ORACLE_DB_URL = Read-Host "Enter Oracle JDBC URL"

$env:ORACLE_DB_USERNAME = Read-Host "Enter Oracle Username"

$env:ORACLE_DB_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Enter Oracle Password" -AsSecureString)).Password
```

For the first application startup, configure the initial Admin and Faculty passwords:

```powershell
$env:EDUMANAGE_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Enter Admin Password" -AsSecureString)).Password

$env:EDUMANAGE_FACULTY_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Enter Faculty Password" -AsSecureString)).Password
```

Choose strong, unique passwords containing at least 12 characters and no more than 72 UTF-8 bytes.

The application initializes missing user accounts with BCrypt-hashed passwords.
### 4. Run the application

.\mvnw.cmd spring-boot:run

### 5. Access EduManage

Open your browser and navigate to:

http://localhost:8080

Sign in using the username admin or faculty and the corresponding configured password.

## Application Screenshots

Application screenshots will be added to demonstrate the login page, academic dashboard, student management, bulk registration and analytics.

## Key Technical Highlights

Layered application architecture.

Parameterized SQL queries using JdbcTemplate.

Transactional bulk student registration.

Database-level constraints for data integrity.

Centralized exception handling.

Role-based authentication and authorization.

Externalized database credentials.

Responsive academic dashboard.

## Future Enhancements

Cloud deployment.

Individual faculty account management.

Department-specific faculty permissions.

Automated academic notifications.

Comprehensive automated testing.

Upgrade to a supported Oracle Database version.

## Project Status

Functional local portfolio application. Cloud deployment is planned as a future enhancement.

## Developer

Vijayalakshmi G

B.Tech Information Technology
Tagore Engineering College
2023–2027

Developed as a hands-on full-stack project to demonstrate Java backend development, relational database management, REST API design and application security.
