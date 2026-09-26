package com.dudemaker.repository;

import com.dudemaker.entity.Message;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findBySenderAndReceiverOrderByCreatedAtAsc(
            User sender,
            User receiver
    );

    List<Message> findByReceiverAndReadFalse(User receiver);

    @Query("""
        SELECT m FROM Message m
        WHERE (m.sender = :user1 AND m.receiver = :user2)
           OR (m.sender = :user2 AND m.receiver = :user1)
        ORDER BY m.createdAt ASC
    """)
    List<Message> findConversation(
            @Param("user1") User user1,
            @Param("user2") User user2
    );

    @Query("""
        SELECT m FROM Message m
        WHERE m.sender = :user OR m.receiver = :user
        ORDER BY m.createdAt DESC
    """)
    List<Message> findAllUserMessages(
            @Param("user") User user
    );
}