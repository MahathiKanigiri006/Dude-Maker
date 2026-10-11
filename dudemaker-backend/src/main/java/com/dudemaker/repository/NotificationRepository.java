package com.dudemaker.repository;

import com.dudemaker.entity.Notification;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserOrderByCreatedAtDesc(User user);

    List<Notification> findByUserAndReadFalse(User user);

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId AND n.read = false")
    long countUnreadByUserId(@Param("userId") Long userId);

    @Modifying(clearAutomatically = true)
    @Query("UPDATE Notification n SET n.read = true WHERE n.user.id = :userId AND n.read = false")
    int markAllReadByUserId(@Param("userId") Long userId);
    
    @Modifying(clearAutomatically = true)
    @Query("""
        UPDATE Notification n
        SET n.read = true
        WHERE n.user.id = :receiverId
          AND n.actorUser.id = :senderId
          AND n.type = 'MESSAGE'
          AND n.read = false
        """)
    int markMessageNotificationsAsRead(
            @Param("receiverId") Long receiverId,
            @Param("senderId") Long senderId
    );
}