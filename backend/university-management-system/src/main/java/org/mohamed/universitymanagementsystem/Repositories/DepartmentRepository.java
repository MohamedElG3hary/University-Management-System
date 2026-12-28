package org.mohamed.universitymanagementsystem.Repositories;

import org.mohamed.universitymanagementsystem.Domain.Entities.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, UUID> {


    boolean existsByName(String name);
    boolean existsByCode(String code);
}
