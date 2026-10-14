
package com.dudemaker.repository;

import com.dudemaker.entity.LoginActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoginActivityRepository
        extends JpaRepository<LoginActivity, Long> {

    List<LoginActivity>
    findTop20ByUserIdOrderByLoginTimeDesc(Long userId);
}
