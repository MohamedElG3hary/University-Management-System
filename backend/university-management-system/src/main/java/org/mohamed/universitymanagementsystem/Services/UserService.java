package org.mohamed.universitymanagementsystem.Services;

import org.mohamed.universitymanagementsystem.Domain.Entities.Users;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {

    Page<Users> getUsers(Pageable pageable);


}
