package com.dudemaker.service;

import com.dudemaker.entity.LoginActivity;
import com.dudemaker.entity.User;
import com.dudemaker.repository.LoginActivityRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LoginActivityService {

    private final LoginActivityRepository loginActivityRepository;

    public LoginActivityService(LoginActivityRepository loginActivityRepository) {
        this.loginActivityRepository = loginActivityRepository;
    }

    public LoginActivity recordLogin(LoginActivity loginActivity) {
        return loginActivityRepository.save(loginActivity);
    }

    public LoginActivity saveLoginActivity(LoginActivity loginActivity) {
        return loginActivityRepository.save(loginActivity);
    }

    public Optional<LoginActivity> getLoginActivityById(Long id) {
        return loginActivityRepository.findById(id);
    }

    public List<LoginActivity> getUserLoginActivities(User user) {
        return loginActivityRepository.findByUserOrderByLoginTimeDesc(user);
    }

    public List<LoginActivity> getAllLoginActivities() {
        return loginActivityRepository.findAll();
    }

    public void deleteLoginActivity(Long id) {
        loginActivityRepository.deleteById(id);
    }
}