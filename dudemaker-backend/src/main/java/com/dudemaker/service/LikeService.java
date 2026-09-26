package com.dudemaker.service;

import com.dudemaker.entity.Like;
import com.dudemaker.entity.User;
import com.dudemaker.repository.LikeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LikeService {

    private final LikeRepository likeRepository;

    public LikeService(LikeRepository likeRepository) {
        this.likeRepository = likeRepository;
    }

    public Like likeUser(Like like) {
        return likeRepository.save(like);
    }

    public Like saveLike(Like like) {
        return likeRepository.save(like);
    }

    public Optional<Like> getLikeById(Long id) {
        return likeRepository.findById(id);
    }

    public List<Like> getLikesByUser(User user) {
        return likeRepository.findByUser(user);
    }

    public List<Like> getLikedByUser(User user) {
        return likeRepository.findByLikedUser(user);
    }

    public boolean hasLiked(User user, User likedUser) {
        return likeRepository.existsByUserAndLikedUser(user, likedUser);
    }

    public List<Like> getAllLikes() {
        return likeRepository.findAll();
    }

    public void removeLike(Long id) {
        likeRepository.deleteById(id);
    }
}