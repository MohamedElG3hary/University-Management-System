package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.Entities.Student;

import java.math.BigDecimal;
import java.util.UUID;

public interface StudentService {

        Student getStudentProfile(UUID studentId);

        BigDecimal recalculateAndUpdateCgpa(UUID studentId);


}
