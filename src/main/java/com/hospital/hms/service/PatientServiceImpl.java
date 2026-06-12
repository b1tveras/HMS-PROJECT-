package com.hospital.hms.service;

import com.hospital.hms.exception.PatientNotFoundException;
import com.hospital.hms.model.Patient;
import com.hospital.hms.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;


    @Autowired
    public PatientServiceImpl(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }


    @Override
    public Patient addPatient(Patient patient) {
        return patientRepository.save(patient);
    }


    @Override
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    @Override
    public Patient getPatientById(String id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException(
                        "Patient not found with id: " + id));
    }


    @Override
    public Patient updatePatient(String id, Patient patientDetails) {
        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException(
                        "Patient not found with id: " + id));
        existingPatient.setPatientName(patientDetails.getPatientName());
        existingPatient.setAge(patientDetails.getAge());
        existingPatient.setGender(patientDetails.getGender());
        existingPatient.setBloodGroup(patientDetails.getBloodGroup());
        existingPatient.setDisease(patientDetails.getDisease());
        existingPatient.setDoctorName(patientDetails.getDoctorName());
        existingPatient.setPhoneNumber(patientDetails.getPhoneNumber());
        existingPatient.setAddress(patientDetails.getAddress());
        existingPatient.setAdmissionDate(patientDetails.getAdmissionDate());

        return patientRepository.save(existingPatient);
    }


    @Override
    public void deletePatient(String id) {
        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException(
                        "Patient not found with id: " + id));

        patientRepository.delete(existingPatient);
    }
}
