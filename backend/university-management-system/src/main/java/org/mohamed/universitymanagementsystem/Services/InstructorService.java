package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.Entities.Instructor;

import java.util.UUID;

public interface InstructorService {

    Instructor getInstructorById(UUID instructorId);



}
