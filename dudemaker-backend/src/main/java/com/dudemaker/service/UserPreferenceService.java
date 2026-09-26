package com.dudemaker.service;

import com.dudemaker.entity.User;
import com.dudemaker.entity.UserPreference;
import com.dudemaker.repository.UserPreferenceRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserPreferenceService {

    private final UserPreferenceRepository userPreferenceRepository;

    public UserPreferenceService(UserPreferenceRepository userPreferenceRepository) {
        this.userPreferenceRepository = userPreferenceRepository;
    }

    public UserPreference createPreferences(UserPreference preferences) {
        return userPreferenceRepository.save(preferences);
    }

    public UserPreference savePreferences(UserPreference preferences) {
        return userPreferenceRepository.save(preferences);
    }

    public Optional<UserPreference> getPreferencesById(Long id) {
        return userPreferenceRepository.findById(id);
    }

    public Optional<UserPreference> getPreferencesByUser(User user) {
        return userPreferenceRepository.findByUser(user);
    }

    public Optional<UserPreference> getPreferencesByUserId(Long userId) {
        return userPreferenceRepository.findByUserId(userId);
    }

    public void deletePreferences(Long id) {
        userPreferenceRepository.deleteById(id);
    }
}