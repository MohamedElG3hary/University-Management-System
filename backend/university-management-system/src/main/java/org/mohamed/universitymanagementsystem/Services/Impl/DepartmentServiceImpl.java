package org.mohamed.universitymanagementsystem.Services.Impl;

import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Department;
import org.mohamed.universitymanagementsystem.Domain.UpdateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Excepctions.DepartmentNotFoundException;
import org.mohamed.universitymanagementsystem.Excepctions.DuplicateResourceException;
import org.mohamed.universitymanagementsystem.Repositories.DepartmentRepository;
import org.mohamed.universitymanagementsystem.Services.DepartmentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;

    @Override
    @Transactional
    public Department createDepartment(CreateDepartmentRequest createDepartmentRequest) {
        if (createDepartmentRequest == null) {
            throw new IllegalArgumentException("Create department request cannot be null.");
        }

        if (departmentRepository.existsByName(createDepartmentRequest.getName())) {
            throw new DuplicateResourceException("Department already exists with name: " + createDepartmentRequest.getName());
        }

        if (departmentRepository.existsByCode(createDepartmentRequest.getCode())) {
            throw new DuplicateResourceException("Department already exists with code: " + createDepartmentRequest.getCode());
        }

        Department department = new Department();
        department.setName(createDepartmentRequest.getName());
        department.setCode(createDepartmentRequest.getCode());
        department.setIsActive(true);

        return departmentRepository.save(department);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Department> findAllDepartment(Pageable pageable) {


        return departmentRepository.findAll(pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Department findDepartmentById(UUID departmentId) {

        if (departmentId==null){
            throw new IllegalArgumentException("Department ID : Cannot be null ");
        }

        Department existingDepartment = departmentRepository.findById(departmentId).orElseThrow(
                ()-> new DepartmentNotFoundException(String.format("Department has ID : %s not found ",departmentId))
        );

        return existingDepartment;

    }

    @Override
    @Transactional
    public Department updateDepartment(UUID departmentId, UpdateDepartmentRequest updateDepartmentRequest) {
        if (departmentId==null){
            throw new IllegalArgumentException("Department ID cannot be null.");
        }
        if (updateDepartmentRequest==null){
            throw new IllegalArgumentException("Update Department Cannot be NULL");
        }

        Department existingDepartment = findDepartmentById(departmentId);


        if (!existingDepartment.getName().equals(updateDepartmentRequest.getName())
                && departmentRepository.existsByName(updateDepartmentRequest.getName())) {
            throw new DuplicateResourceException("Department already exists with name: " + updateDepartmentRequest.getName());
        }

        if (!existingDepartment.getCode().equals(updateDepartmentRequest.getCode())
                && departmentRepository.existsByCode(updateDepartmentRequest.getCode())) {
            throw new DuplicateResourceException("Department already exists with code: " + updateDepartmentRequest.getCode());
        }


        existingDepartment.setName(updateDepartmentRequest.getName());
        existingDepartment.setCode(updateDepartmentRequest.getCode());
        existingDepartment.setIsActive(updateDepartmentRequest.getIsActive());


        return departmentRepository.save(existingDepartment);

    }

    @Override
    @Transactional
    public void deleteDepartment(UUID departmentId) {
        if (departmentId == null) {
            throw new IllegalArgumentException("Department ID cannot be null.");
        }

        Department department = findDepartmentById(departmentId);
        department.setIsActive(false);
        departmentRepository.save(department);
    }


}
