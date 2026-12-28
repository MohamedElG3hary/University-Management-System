package org.mohamed.universitymanagementsystem.Domain.Entities;

import jakarta.persistence.*;

import lombok.*;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Inheritance(strategy = InheritanceType.JOINED)
@Entity
@Table(name = "users")
@AllArgsConstructor
@NoArgsConstructor
@SuperBuilder
@Setter
@Getter
public abstract class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id",nullable = false ,updatable = false)
    private UUID id;



    @Column(name = "email",nullable = false , unique = true )
    private String email;

    @Column(name = "password_hash",nullable = false )
    private String hashPassword;

    @Column(name = "full_name",nullable = false)
    private String fullName;

    @Column(name = "phone_number",nullable = false )
    private String phoneNumber;

    @Column(name = "role",nullable = false )
    @Enumerated(EnumType.STRING)
    private Role role;


    @Builder.Default
    @Column(name = "is_active",nullable = false )
    private Boolean isActive = true;


    @CreationTimestamp
    @Column(name = "created_at",nullable = false , updatable = false)
    private LocalDateTime createdAt;

}
