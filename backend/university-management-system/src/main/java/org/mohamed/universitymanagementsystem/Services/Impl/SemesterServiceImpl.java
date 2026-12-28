package org.mohamed.universitymanagementsystem.Services.Impl;


import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateSemesterRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Semester;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterActivationRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterRequest;
import org.mohamed.universitymanagementsystem.Excepctions.DuplicateResourceException;
import org.mohamed.universitymanagementsystem.Excepctions.SemesterNotFoundException;
import org.mohamed.universitymanagementsystem.Repositories.SemesterRepository;
import org.mohamed.universitymanagementsystem.Services.SemesterService;
import org.springframework.data.domain.Page;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SemesterServiceImpl implements SemesterService {


    private final SemesterRepository semesterRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<Semester> findAllSemesters(Pageable pageable) {
        return semesterRepository.findAll(pageable);
    }

    @Override
    @Transactional
    public Semester createSemester(CreateSemesterRequest createSemesterRequest) {
        if (createSemesterRequest == null) {
            throw new IllegalArgumentException("Create semester request cannot be null.");
        }

        if (createSemesterRequest.getStartDate() == null || createSemesterRequest.getEndDate() == null
                || !createSemesterRequest.getStartDate().isBefore(createSemesterRequest.getEndDate())) {
            throw new IllegalArgumentException("Start date must be before end date.");
        }

        if (semesterRepository.existsByName(createSemesterRequest.getName())) {
            throw new DuplicateResourceException("Semester already exists with name: " + createSemesterRequest.getName());
        }

        boolean isActive = Boolean.TRUE.equals(createSemesterRequest.getIsActive());
        if (isActive) {
            semesterRepository.deactivateAllActiveSemesters();
        }

        Semester semester = new Semester();
        semester.setName(createSemesterRequest.getName());
        semester.setStartDate(createSemesterRequest.getStartDate());
        semester.setEndDate(createSemesterRequest.getEndDate());
        semester.setIsActive(isActive);

        return semesterRepository.save(semester);
    }


    @Override
    @Transactional(readOnly = true)
    public Semester findSemesterById(UUID semesterId) {
        if (semesterId == null){

            throw new IllegalArgumentException("Semester ID : Cannot be NULL");
        }

        Semester semester= semesterRepository.findById(semesterId).orElseThrow(
                () -> new SemesterNotFoundException(String.format("Semester has ID : %s not found",semesterId))
        );

        return semester;

    }

    @Override
    @Transactional(readOnly = true)
    public Page<Semester> findAllActiveSemesters(Pageable pageable) {
        return semesterRepository.findAllByIsActive(true,pageable);
    }

    @Override
    @Transactional
    public Semester updateSemesterActivation(UUID semesterId, UpdateSemesterActivationRequest updateSemesterActivationRequest) {
        if (semesterId == null) {
            throw new IllegalArgumentException("Semester ID cannot be null.");
        }
        if (updateSemesterActivationRequest == null) {
            throw new IllegalArgumentException("Update Semester cannot be null.");
        }

        Semester existingSemester = findSemesterById(semesterId);

        boolean isActive = Boolean.TRUE.equals(updateSemesterActivationRequest.getIsActive());
        if (isActive) {
            semesterRepository.deactivateOtherSemesters(semesterId);
        }

        existingSemester.setIsActive(isActive);

        return semesterRepository.save(existingSemester);
    }

    @Override
    @Transactional
    public Semester updateSemester(UUID semesterId, UpdateSemesterRequest updateSemesterRequest) {
        if (semesterId == null) {
            throw new IllegalArgumentException("Semester ID cannot be null.");
        }
        if (updateSemesterRequest == null) {
            throw new IllegalArgumentException("Update Semester cannot be null.");
        }

        if (updateSemesterRequest.getStartDate() == null || updateSemesterRequest.getEndDate() == null
                || !updateSemesterRequest.getStartDate().isBefore(updateSemesterRequest.getEndDate())) {
            throw new IllegalArgumentException("Start date must be before end date.");
        }

        Semester existingSemester = findSemesterById(semesterId);

        if (!existingSemester.getName().equals(updateSemesterRequest.getName())
                && semesterRepository.existsByName(updateSemesterRequest.getName())) {
            throw new DuplicateResourceException("Semester already exists with name: " + updateSemesterRequest.getName());
        }

        boolean isActive = Boolean.TRUE.equals(updateSemesterRequest.getIsActive());
        if (isActive) {
            semesterRepository.deactivateOtherSemesters(semesterId);
        }

        existingSemester.setName(updateSemesterRequest.getName());
        existingSemester.setStartDate(updateSemesterRequest.getStartDate());
        existingSemester.setEndDate(updateSemesterRequest.getEndDate());
        existingSemester.setIsActive(isActive);

        return semesterRepository.save(existingSemester);
    }
}
