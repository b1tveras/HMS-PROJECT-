package com.hospital.hms.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Patient entity representing a single patient record stored in the
 * "patients" collection of the "hospitaldb" MongoDB database.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "patients")
public class Patient {

    @Id
    private String id;

    @NotBlank(message = "Patient name must not be blank")
    private String patientName;

    @Positive(message = "Age must be greater than 0")
    private int age;

    private String gender;

    private String bloodGroup;

    private String disease;

    @NotBlank(message = "Doctor name must not be blank")
    private String doctorName;

    @NotBlank(message = "Phone number must not be blank")
    private String phoneNumber;

    private String address;

    private String admissionDate;
}
