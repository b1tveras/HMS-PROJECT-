package com.hospital.hms.service;

import com.hospital.hms.model.Patient;

import java.util.List;


public interface PatientService {

    Patient addPatient(Patient patient);

    List<Patient> getAllPatients();

    Patient getPatientById(String id);

    Patient updatePatient(String id, Patient patient);

    void deletePatient(String id);
}
