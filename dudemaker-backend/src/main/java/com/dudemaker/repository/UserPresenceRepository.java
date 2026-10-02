package com.dudemaker.repository;

import com.dudemaker.entity.UserPresence;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserPresenceRepository extends JpaRepository<UserPresence, Long> {
}