package com.hospital.hms.repository;

import com.hospital.hms.model.Patient;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

/**
 * Repository interface for performing CRUD operations on the
 * Patient collection in MongoDB.
 */
@Repository
public interface PatientRepository extends MongoRepository<Patient, String> {
}
