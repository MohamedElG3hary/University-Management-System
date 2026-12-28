package org.mohamed.universitymanagementsystem.Controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Department;
import org.mohamed.universitymanagementsystem.Domain.UpdateDepartmentRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateDepartmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateDepartmentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetDepartmentResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.DepartmentMapper;
import org.mohamed.universitymanagementsystem.Services.DepartmentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;
    private final DepartmentMapper departmentMapper;


    @PostMapping
    public ResponseEntity<GetDepartmentResponseDto> createDepartment(
            @Valid @RequestBody CreateDepartmentRequestDto createDepartmentRequestDto
            ){
        CreateDepartmentRequest createDepartmentRequest = departmentMapper.fromCreateDepartmentRequest(createDepartmentRequestDto);

        Department department = departmentService.createDepartment(createDepartmentRequest);

        GetDepartmentResponseDto getDepartmentResponseDto =
                departmentMapper.toGetDepartmentResponseDto(department);

        return new ResponseEntity<>(getDepartmentResponseDto, HttpStatus.CREATED);

    }


    @GetMapping
    public ResponseEntity<Page<GetDepartmentResponseDto>> findAllDepartments(Pageable pageable){

        Page<Department>departments = departmentService.findAllDepartment(pageable);

        Page<GetDepartmentResponseDto> getDepartmentResponseDtos =
                departments.map(departmentMapper::toGetDepartmentResponseDto);


        return new ResponseEntity<>(getDepartmentResponseDtos,HttpStatus.OK);
    }

    @GetMapping("/{departmentId}")
    public ResponseEntity<GetDepartmentResponseDto> findDepartmentById(
            @PathVariable UUID departmentId
            ){

        Department department = departmentService.findDepartmentById(departmentId);

        GetDepartmentResponseDto getDepartmentResponseDto =
                departmentMapper.toGetDepartmentResponseDto(department);


        return new ResponseEntity<>(getDepartmentResponseDto,HttpStatus.OK);


    }

    @PutMapping("/{departmentId}")
    public ResponseEntity<GetDepartmentResponseDto> updateDepartment(
            @PathVariable UUID departmentId ,
            @Valid @RequestBody UpdateDepartmentRequestDto updateDepartmentRequestDto
    ){

        UpdateDepartmentRequest updateDepartmentRequest =
                departmentMapper.fromUpdateDepartmentRequestDto(updateDepartmentRequestDto);

        Department updatedDepartment = departmentService.updateDepartment(departmentId , updateDepartmentRequest);

        GetDepartmentResponseDto getDepartmentResponseDto =
                departmentMapper.toGetDepartmentResponseDto(updatedDepartment);

        return new ResponseEntity<>(getDepartmentResponseDto,HttpStatus.OK);
    }

    @DeleteMapping("/{departmentId}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable UUID departmentId
    ){

        departmentService.deleteDepartment(departmentId);


        return ResponseEntity.noContent().build();


    }



}
