package org.mohamed.universitymanagementsystem.Services.Impl;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Instructor;
import org.mohamed.universitymanagementsystem.Excepctions.UserNotFoundException;
import org.mohamed.universitymanagementsystem.Repositories.InstructorRepository;
import org.mohamed.universitymanagementsystem.Services.InstructorService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InstructorServiceImpl  implements InstructorService {

    private final InstructorRepository instructorRepository;

    @Override
    @Transactional(readOnly = true)
    public Instructor getInstructorById(UUID instructorId) {
        if (instructorId == null) {
            throw new IllegalArgumentException("Instructor ID cannot be null.");
        }

        return instructorRepository.findById(instructorId)
                .orElseThrow(() -> new UserNotFoundException("Instructor not found with ID: " + instructorId));
    }

}
