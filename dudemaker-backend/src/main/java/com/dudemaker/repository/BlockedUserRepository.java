package com.dudemaker.repository;

import com.dudemaker.entity.BlockedUser;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BlockedUserRepository extends JpaRepository<BlockedUser, Long> {

    List<BlockedUser> findByBlocker(User blocker);

    boolean existsByBlockerAndBlocked(User blocker, User blocked);
}