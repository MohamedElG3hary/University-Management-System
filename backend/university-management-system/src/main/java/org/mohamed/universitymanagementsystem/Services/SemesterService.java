package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.CreateSemesterRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Semester;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterActivationRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface SemesterService {

    Page<Semester>findAllSemesters(Pageable pageable);

    Semester createSemester(CreateSemesterRequest createSemesterRequest);

    Semester findSemesterById(UUID semesterId);


    Page<Semester> findAllActiveSemesters(Pageable pageable);

    Semester updateSemesterActivation(UUID semesterId , UpdateSemesterActivationRequest updateSemesterActivationRequest);

    Semester updateSemester(UUID semesterId , UpdateSemesterRequest updateSemesterRequest);


}
