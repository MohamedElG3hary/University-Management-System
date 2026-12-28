package org.mohamed.universitymanagementsystem.Controllers;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mohamed.universitymanagementsystem.Domain.CreateSemesterRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Semester;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterActivationRequest;
import org.mohamed.universitymanagementsystem.Domain.UpdateSemesterRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateSemesterRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateSemesterActivationRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.UpdateSemesterRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetSemesterResponseDto;
import org.mohamed.universitymanagementsystem.Mappers.SemesterMapper;
import org.mohamed.universitymanagementsystem.Services.SemesterService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping(path = "/api/v1/semesters")
@RequiredArgsConstructor
public class SemesterController {

    private final SemesterService semesterService;

    private final SemesterMapper semesterMapper;



    @GetMapping
    public ResponseEntity<Page<GetSemesterResponseDto>> getAllSemesters(
            Pageable pageable
    ){

        Page<Semester>semesters = semesterService.findAllSemesters(pageable);

        Page<GetSemesterResponseDto>  getSemesterResponseDtos = semesters.map(semesterMapper::toGetSemesterResponseDto);

        return new ResponseEntity<>(getSemesterResponseDtos , HttpStatus.OK);

    }

    @GetMapping("/{semesterId}")
    public ResponseEntity<GetSemesterResponseDto> getSemester(
            @PathVariable UUID semesterId
            ){


        Semester semester = semesterService.findSemesterById(semesterId);

        GetSemesterResponseDto getSemesterResponseDto =
                semesterMapper.toGetSemesterResponseDto(semester);

        return new ResponseEntity<>(getSemesterResponseDto,HttpStatus.OK);

    }

    @PostMapping
    public  ResponseEntity<GetSemesterResponseDto> createSemester(
            @Valid @RequestBody CreateSemesterRequestDto createSemesterRequestDto
            ){

        CreateSemesterRequest createSemesterRequest = semesterMapper.fromCreateSemesterRequestDto(createSemesterRequestDto);

        Semester newSemester = semesterService.createSemester(createSemesterRequest);

        GetSemesterResponseDto getSemesterResponseDto =
                semesterMapper.toGetSemesterResponseDto(newSemester);

        return new ResponseEntity<>(getSemesterResponseDto,HttpStatus.CREATED);

    }


    @GetMapping("/active")
    public ResponseEntity<Page<GetSemesterResponseDto>>findAllActiveSemesters(Pageable pageable){

        Page<Semester>activeSemesters = semesterService.findAllActiveSemesters(pageable);

        Page<GetSemesterResponseDto> getActiveSemesterResponseDtos =
                activeSemesters.map(semesterMapper::toGetSemesterResponseDto);

        return new ResponseEntity<>(getActiveSemesterResponseDtos , HttpStatus.OK);


    }

    @PatchMapping("/{semesterId}/active")
    public ResponseEntity<GetSemesterResponseDto> updateSemesterActivation(
            @PathVariable UUID semesterId ,
            @Valid @RequestBody UpdateSemesterActivationRequestDto updateSemesterActivationRequestDto
    ){

        UpdateSemesterActivationRequest updateSemesterActivationRequest =
                semesterMapper.fromUpdateActivationSemesterRequestDto(updateSemesterActivationRequestDto);

        Semester updatedSemester = semesterService.updateSemesterActivation(semesterId , updateSemesterActivationRequest);


        GetSemesterResponseDto getSemesterResponseDto =
                semesterMapper.toGetSemesterResponseDto(updatedSemester);


        return new ResponseEntity<>(getSemesterResponseDto,HttpStatus.OK);


    }

    @PutMapping("/{semesterId}")
    public ResponseEntity<GetSemesterResponseDto> updateSemester(
            @PathVariable UUID semesterId ,
            @Valid @RequestBody UpdateSemesterRequestDto updateSemesterRequestDto
            ){


        UpdateSemesterRequest updateSemesterRequest = semesterMapper.fromUpdateSemesterRequestDto(updateSemesterRequestDto);

        Semester updatedSemester = semesterService.updateSemester(semesterId , updateSemesterRequest);

        GetSemesterResponseDto getSemesterResponseDto =
                semesterMapper.toGetSemesterResponseDto(updatedSemester);

        return new ResponseEntity<>(getSemesterResponseDto , HttpStatus.OK);



    }
}
