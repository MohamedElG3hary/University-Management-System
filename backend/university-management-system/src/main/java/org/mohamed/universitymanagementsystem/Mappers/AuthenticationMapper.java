package org.mohamed.universitymanagementsystem.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mohamed.universitymanagementsystem.Domain.TokenResult;
import org.mohamed.universitymanagementsystem.Domain.dtos.response.GetAuthenticationResponseDto;

@Mapper(componentModel = "spring",unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AuthenticationMapper {

    GetAuthenticationResponseDto toGetAuthenticationResponseDto(TokenResult tokenResult);

}
