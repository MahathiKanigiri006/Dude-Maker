package com.dudemaker.repository;

import com.dudemaker.entity.LoginActivity;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoginActivityRepository extends JpaRepository<LoginActivity, Long> {

    List<LoginActivity> findByUserOrderByLoginTimeDesc(User user);
}