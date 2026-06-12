 Hospital Management System (CareSync)

 Project Overview

CareSync is a Hospital Management System developed using Spring Boot, MongoDB,and JavaScript. It is a web-based application that helps manage hospital patient records in an easy and organized way.

The main purpose of this project is to store patient information, update records, search patients quickly, and manage hospital data through a simple dashboard.

---

 Features

 Add new patient records
 View all patients
 Update patient details
 Delete patient records
 Search patients by name, doctor, or disease
 Filter patients by gender and blood group
 Dashboard showing total patients, average age, and recent admissions
 Dark Mode and Light Mode support
 Form validation for correct data entry
 Global exception handling for better error messages

---

Technology Used

Backend: Spring Boot, Java 17
Database:MongoDB
Frontend:HTML, CSS, JavaScript
Build Tool:Maven



Project Structure

The project follows a layered architecture:

Controller:Handles API requests
Service:Contains business logic
Repository:Communicates with MongoDB
Model:Stores patient data
Exception:Handles custom and global exceptions
Config:Database configuration files

---

 Patient Information

Each patient record contains the following details:

Patient Name
Age
Gender
Blood Group
Admission Date
Doctor Name
Phone Number
Disease
Address

The patient data is stored in the patients collection in MongoDB.

---



Requirements -

JDK 17 or above
Maven
MongoDB installed and running

steps -

1. Configure MongoDB connection in application.properties:

   ```
   spring.data.mongodb.uri=mongodb://localhost:27017/hospitaldb
   ```

2. Build the project:

   ```
   mvn clean package
   ```

3. Run the application:

   ```
   mvn spring-boot:run
   ```

4. Open the browser and visit:

   ```
   http://localhost:8080
   ```

---

REST API Endpoints
GET /api/patients → View all patient records.
GET /api/patients/{id} → View details of a single patient using ID.
POST /api/patients → Add a new patient record.
PUT /api/patients/{id} → Update an existing patient's information.
DELETE /api/patients/{id} → Delete a patient record by ID.


Sample Patient JSON

```json
{
  "patientName": "aman singh ", "age": 34, "gender": "Male", "bloodGroup": "O+", "admissionDate": "2026-06-12", "doctorName": "Dr. rampal", "phoneNumber": "88532229875", "disease": "Fever", "address": "punjab"
}
```




Conclusion

CareSync is a simple Hospital Management System that demonstrates CRUD operations, REST APIs, MongoDB integration, Spring Boot backend development, and frontend interaction using JavaScript. It provides an easy way to manage patient records and helps understand full-stack application development using Java and MongoDB.
