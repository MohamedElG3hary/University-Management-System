package org.mohamed.universitymanagementsystem.Repositories;

import org.mohamed.universitymanagementsystem.Domain.Entities.Semester;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SemesterRepository extends JpaRepository<Semester, UUID> {


    Page<Semester> findAllByIsActive(Boolean isActive , Pageable pageable);

    Optional<Semester> findByIsActiveTrue();

    @Modifying
    @Query("UPDATE Semester s SET s.isActive = false WHERE s.isActive = true AND s.id <> :id")
    void deactivateOtherSemesters(@Param("id") UUID id);



    boolean existsByName(String semesterName);


    @Modifying
    @Query("UPDATE Semester s SET s.isActive = false WHERE s.isActive = true")
    void deactivateAllActiveSemesters();



}
