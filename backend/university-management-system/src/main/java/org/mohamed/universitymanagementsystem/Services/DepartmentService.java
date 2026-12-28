package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.CreateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Department;
import org.mohamed.universitymanagementsystem.Domain.UpdateDepartmentRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface DepartmentService {


    Department createDepartment(CreateDepartmentRequest createDepartmentRequest);

    Page<Department> findAllDepartment(Pageable pageable);

    Department findDepartmentById(UUID departmentId);

    Department updateDepartment(UUID departmentId , UpdateDepartmentRequest updateDepartmentRequest);

    void deleteDepartment(UUID departmentId);


}
