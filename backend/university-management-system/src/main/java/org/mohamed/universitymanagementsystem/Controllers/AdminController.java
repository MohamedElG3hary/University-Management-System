package org.mohamed.universitymanagementsystem.Controllers;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateInstructorRequest;
import org.mohamed.universitymanagementsystem.Domain.CreateStudentRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Instructor;
import org.mohamed.universitymanagementsystem.Domain.Entities.Student;
import org.mohamed.universitymanagementsystem.Domain.Entities.Users;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateInstructorRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateStudentRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateUserStatusRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetInstructorResponseDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetStudentResponseDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetUserResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.InstructorMapper;
import org.mohamed.universitymanagementsystem.Mappers.StudentMapper;
import org.mohamed.universitymanagementsystem.Mappers.UserMapper;
import org.mohamed.universitymanagementsystem.Services.AdminService;
import org.mohamed.universitymanagementsystem.Services.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {


    private final AdminService adminService;
    private final UserService userService;
    private final StudentMapper studentMapper;
    private final InstructorMapper instructorMapper;
    private final UserMapper userMapper;

    @PostMapping("/student")
    public ResponseEntity<GetStudentResponseDto> addStudent(
            @Valid @RequestBody CreateStudentRequestDto studentRequestDto
            ) {

        CreateStudentRequest createStudentRequest = studentMapper.fromCreateStudentRequestDto(studentRequestDto);

        Student createdStudent = adminService.createStudent(createStudentRequest);

        GetStudentResponseDto getStudentResponseDto = studentMapper.toCreateStudentResponseDto(createdStudent);


        return new ResponseEntity<>(getStudentResponseDto, HttpStatus.CREATED);



    }

    @PostMapping("/instructor")
    public ResponseEntity<GetInstructorResponseDto> addInstructor(
            @Valid @RequestBody CreateInstructorRequestDto createInstructorRequestDto
            ) {
        CreateInstructorRequest createInstructorRequest = instructorMapper.fromCreateInstructorRequestDto(createInstructorRequestDto);

        Instructor createInstructor = adminService.createInstructor(createInstructorRequest);

        GetInstructorResponseDto getInstructorResponseDto = instructorMapper.toCreateInstructorResponseDto(createInstructor);


        return new ResponseEntity<>(getInstructorResponseDto, HttpStatus.CREATED);


    }


    @GetMapping("/users")
    public ResponseEntity<Page<GetUserResponseDto>> getUsers(Pageable pageable) {

        Page<Users> users = userService.getUsers(pageable);

        Page<GetUserResponseDto> userResponseDtos =
                users.map(user->userMapper.toGetUserResponseDto(user));


        return new ResponseEntity<>(userResponseDtos,HttpStatus.OK);


    }


    @PatchMapping("/users/{id}/status")
    public ResponseEntity<GetUserResponseDto> updateUserStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserStatusRequestDto requestDto
    ) {
        Users userUpdatedStatus = adminService.updateUserStatus(id, requestDto.getIsActive());

        GetUserResponseDto getUserResponseDto = userMapper.toGetUserResponseDto(userUpdatedStatus);

        return new ResponseEntity<>(getUserResponseDto, HttpStatus.OK);
    }


}
