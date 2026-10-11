
package com.dudemaker.repository;

import com.dudemaker.entity.ConversationDeletion;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface ConversationDeletionRepository
        extends JpaRepository<ConversationDeletion, Long> {

    Optional<ConversationDeletion> findByUserAndOtherUser(
            User user,
            User otherUser
    );

    List<ConversationDeletion> findByUser(User user);

    void deleteByUserAndOtherUser(
            User user,
            User otherUser
    );
}