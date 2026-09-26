package com.dudemaker.repository;

import com.dudemaker.entity.Notification;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserOrderByCreatedAtDesc(User user);

    List<Notification> findByUserAndReadFalse(User user);

    List<Notification> findByUserAndPendingTrue(User user);
}