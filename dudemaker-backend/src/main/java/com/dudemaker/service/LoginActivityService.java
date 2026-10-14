
package com.dudemaker.service;

import com.dudemaker.entity.LoginActivity;
import com.dudemaker.repository.LoginActivityRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LoginActivityService {

    private final LoginActivityRepository repository;

    public LoginActivityService(
            LoginActivityRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void recordLogin(
            Long userId,
            String method,
            String deviceInfo,
            String ipAddress) {

        LoginActivity activity = new LoginActivity();
        activity.setUserId(userId);
        activity.setLoginMethod(method);
        activity.setDeviceInfo(
                deviceInfo == null ? "Unknown device"
                        : deviceInfo.substring(
                                0, Math.min(deviceInfo.length(), 255))
        );
        activity.setIpAddress(ipAddress);

        repository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<LoginActivity> getRecentLogins(Long userId) {
        return repository.findTop20ByUserIdOrderByLoginTimeDesc(userId);
    }
}
