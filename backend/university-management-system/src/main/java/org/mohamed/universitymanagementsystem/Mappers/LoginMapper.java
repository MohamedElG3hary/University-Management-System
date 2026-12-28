package org.mohamed.universitymanagementsystem.Mappers;


import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.CreateLoginRequest;
import org.mohamed.universitymanagementsystem.Domain.dtos.request.CreateLoginRequestDto;

@Mapper(componentModel = "spring",unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LoginMapper {

    CreateLoginRequest fromCreateLoginRequestDto(CreateLoginRequestDto createLoginRequestDto);

}
