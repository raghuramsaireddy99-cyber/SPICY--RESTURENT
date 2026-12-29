package com.spicyfood.repository;

import com.spicyfood.entity.Enums;
import com.spicyfood.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(Enums.RoleName name);
}
