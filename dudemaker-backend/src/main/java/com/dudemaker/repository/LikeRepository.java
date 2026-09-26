package com.dudemaker.repository;

import com.dudemaker.entity.Like;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LikeRepository extends JpaRepository<Like, Long> {

    List<Like> findByUser(User user);

    List<Like> findByLikedUser(User likedUser);

    boolean existsByUserAndLikedUser(User user, User likedUser);
}