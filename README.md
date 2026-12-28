# 🎓 University Management System

![Java](https://img.shields.io/badge/Java-21+-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Layered%20Architecture-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Security](https://img.shields.io/badge/Security-JWT%20%7C%20RBAC-800080?style=flat-square&logo=jsonwebtokens&logoColor=white)
![Architecture](https://img.shields.io/badge/Data%20Access-JPQL%20%7C%20%40EntityGraph-007ACC?style=flat-square)


A full-stack **University Management System** built with **Java, Spring Boot, PostgreSQL, and React (Vite)**. It streamlines core academic workflows for **Students**, **Instructors**, and **Admins**—featuring smart prerequisite-based course filtering, conflict-free enrollment validation, grading, and automated Cumulative GPA (CGPA) calculation.

---

## ✨ Key Features

* **Smart Prerequisite-Based Course Filtering**
  * Students only see courses from their own department that are active, not yet passed, and whose prerequisite course has been completed in a **prior semester** with a passing grade.
  * All filtering happens directly at the database level using custom JPQL `@Query` + `@EntityGraph` to preserve pagination integrity and prevent `N+1` query issues.
* **Course Enrollment & Validation**
  * Prevents duplicate enrollments, enforces prerequisite completion as a second line of defense in the backend, and handles semester-based registration.
* **Automated CGPA Calculation**
  * Whenever an instructor assigns or updates a student's grade, the backend automatically calculates the letter grade and grade points, flushes the enrollment record, and atomically recalculates and updates the student's `cumulativeGpa` in the database.
  * Formula: `CGPA = Sum(GradePoints * CreditHours) / Sum(CreditHours)`
* **Role-Based Portals & JWT Authentication**
  * Dedicated interfaces and endpoints for **Admin**, **Instructor**, and **Student** roles secured via Spring Security, JWT Bearer tokens, and CORS configuration.
* **Layered, Maintainable Architecture**
  * Clean separation of concerns across Controllers, Services, Repositories, Domain Entities/DTOs, Mappers, Exceptions, Security, and Utils.

---

## 🛠️ Tech Stack & Libraries

### Backend

* **Language:** Java (Java 21)
* **Framework:** Spring Boot
* **Data Access:** Spring Data JPA / Hibernate (`@EntityGraph`, `open-in-view=false`)
* **Database:** PostgreSQL
* **Mapping & Boilerplate:** MapStruct, Lombok
* **Security / Auth:** Spring Security (JWT Bearer Authentication & CORS)
* **Build Tool:** Maven (with Maven Wrapper)

### Frontend

* **Library / Framework:** React
* **Build Tool:** Vite
* **Routing:** React Router (`react-router-dom`)
* **HTTP Client:** Axios
* **Styling:** Custom CSS (`src/styles`)

---

## 🏗️ Project Structure

```text
University-Management-System/
├── backend/
│   └── university-management-system/
│       ├── .mvn/wrapper/
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/org/mohamed/universitymanagementsystem/
│       │   │   │   ├── Config/            # App & CORS configuration
│       │   │   │   ├── Controllers/       # REST Controllers
│       │   │   │   ├── Domain/
│       │   │   │   │   ├── dtos/
│       │   │   │   │   │   ├── request/   # Incoming request payloads
│       │   │   │   │   │   └── response/  # Outgoing API responses
│       │   │   │   │   └── Entities/      # JPA Entities
│       │   │   │   ├── Excepctions/       # Custom exceptions & handler
│       │   │   │   ├── Mappers/           # MapStruct mappers
│       │   │   │   ├── Repositories/      # Spring Data JPA repositories
│       │   │   │   ├── Security/          # Spring Security & JWT config
│       │   │   │   ├── Services/
│       │   │   │   │   └── Impl/          # Service implementations
│       │   │   │   └── Utils/             # Helper & utility classes
│       │   │   └── resources/
│       │   │       └── application.properties
│       │   └── test/                      # Unit & integration tests
│       └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── api/                           # Axios API clients
│   │   ├── components/                    # Reusable UI components
│   │   ├── context/                       # React Context (Auth / State)
│   │   ├── pages/
│   │   │   ├── admin/                     # Admin portal pages
│   │   │   ├── instructor/                # Instructor portal pages
│   │   │   └── student/                   # Student portal pages
│   │   ├── styles/                        # Stylesheets
│   │   └── utils/                         # Frontend helpers
│   └── package.json
│
└── docs/
    └── screenshots/                       # API & UI screenshots
```

---

## 🔄 How the Core Flows Work

### 1. Dynamic Course Availability Flow

1. The student opens the registration page (`/student/register`).
2. The frontend calls:

   ```http
   GET /api/v1/students/{studentId}/available-courses?semesterId={activeSemesterId}
   ```
3. `StudentController` delegates to `CourseServiceImpl.getAvailableCoursesForStudent(...)`.
4. `CourseRepository.findAvailableCoursesForStudent(...)` runs a single JPQL query with `@EntityGraph` that returns only courses matching:
   * The student's department (`c.department.id = :departmentId`)
   * Active status (`c.isActive = true`)
   * Either no prerequisite (`c.prerequisiteCourse IS NULL`) **OR** the prerequisite was passed in a prior semester (`e.numericGrade >= :passingGrade AND e.semester.id <> :semesterId`)
   * Not already passed by the student (`NOT EXISTS ...`)

### 2. Grading & Automated CGPA Flow

1. An instructor assigns or updates a student's numeric grade (`0–100`) via `EnrollmentServiceImpl.updateGrade(...)`.
2. The service validates the instructor's assignment, ensures the enrollment is not `DROPPED`, and computes:
   * `letterGrade`
   * `gradePoints`
   * Sets status to `COMPLETED`
3. Calls `enrollmentRepository.saveAndFlush(enrollment)` so the updated grade is immediately written to PostgreSQL.
4. Automatically triggers `studentService.recalculateAndUpdateCgpa(studentId)` inside the same `@Transactional` boundary.
5. `StudentServiceImpl` fetches all non-dropped graded enrollments via `findByStudentIdAndGradePointsIsNotNullAndStatusNot(...)`, computes the weighted CGPA rounded to 2 decimal places (`HALF_UP`), and updates `student.cumulativeGpa`.

---

## 🚀 Getting Started (Download & Run Locally)

### Prerequisites

* **Git**
* **Java 21** (JDK 21)
* **Maven 3.8+** (or use the included `./mvnw` wrapper)
* **Node.js 18+** & **npm**
* **PostgreSQL 14+** (local or Docker)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/University-Management-System.git
cd University-Management-System
```

### 2. Setup the Database (PostgreSQL)

Create a database for the project:

```sql
CREATE DATABASE university_db;
```

### 3. Configure & Run the Backend

Navigate to the backend directory:

```bash
cd backend/university-management-system
```

Update `src/main/resources/application.properties` with your database credentials:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/university_db
spring.datasource.username=your_postgres_username
spring.datasource.password=your_postgres_password

spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
spring.jpa.show-sql=true
```

Run the Spring Boot server:

```bash
./mvnw spring-boot:run
```

*(Or on Windows: `mvnw.cmd spring-boot:run`)*

The backend API will run on: `http://localhost:8080`

### 4. Configure & Run the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

The React app will run on: `http://localhost:5173` (default Vite port).

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticate user and return JWT Bearer token |
| `GET` | `/api/v1/admin/users` | Admin: List all users (paginated, requires Bearer Token) |
| `POST` | `/api/v1/admin/student` | Admin: Create a new student account |
| `POST` | `/api/v1/departments` | Create a new academic department (e.g., CS) |
| `POST` | `/api/v1/semesters` | Create an active academic semester (e.g., Fall 2026) |
| `POST` | `/api/v1/courses` | Create a course (with optional `prerequisiteCourseId` & schedules) |
| `POST` | `/api/v1/students/{studentId}/enrollments` | Enroll a student in a course for a semester |
| `GET` | `/api/v1/students/{studentId}/available-courses?semesterId={id}` | Get paginated courses available for a student based on department & prerequisites |
| `POST` | `/api/v1/students/{studentId}/recalculate-cgpa` | Manually trigger CGPA recalculation (optional / admin utility) |

---

## 📸 Screenshots (API Creation & Testing Workflow)

> Place your screenshots inside a `docs/screenshots/` folder in the root of your repository so GitHub renders them automatically.

### 1. Authentication & Admin Access

#### Login Request (JWT Token Generation)

![Login Request](docs/screenshots/LoginRequest.png)

#### Admin Authorized Request (Get Users)

![Admin Login](docs/screenshots/AdminLogin.png)

### 2. Academic Setup

#### Create Department

![Create Department](docs/screenshots/CreateDepartment.png)

#### Create Active Semester

![Create Active Semester](docs/screenshots/CreateActiveSemester.png)

#### Create Student

![Create Student](docs/screenshots/CreateStudent.png)

### 3. Courses & Prerequisites

#### Create Prerequisite Course (CS101)

![Create Prerequisite Course](docs/screenshots/CreatePrerequisiteCourse.png)

#### Create Main Course with Prerequisite (CS102)

![Create Main Course with Prerequisite](docs/screenshots/CreateMainCoursewithPrerequisite(CS102).png)

### 4. Student Enrollment

#### Enroll Student in CS101

![Enroll Student in CS101](docs/screenshots/EnrollStudentinCS101.png)

---

## 👤 Author

**Mohamed ElGohary**

* GitHub: [mohamed-elg3hary](https://github.com/MohamedElG3hary)
