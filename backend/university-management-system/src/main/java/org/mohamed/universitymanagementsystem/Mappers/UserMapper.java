package org.mohamed.universitymanagementsystem.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateUserRequest;
import org.mohamed.universitymanagementsystem.Domain.Entities.Users;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateUserRequestDto;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetUserResponseDto;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface UserMapper {

    // FROM REQUEST DTO TO REQUEST
    CreateUserRequest fromCreateUserRequestDto(CreateUserRequestDto createUserRequestDto);

    // FROM ENTITY TO RESPONSE
    GetUserResponseDto toGetUserResponseDto(Users user);
}
