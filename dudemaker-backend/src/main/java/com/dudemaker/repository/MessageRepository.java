
package com.dudemaker.repository;

import com.dudemaker.dto.ConversationSummaryView;
import com.dudemaker.entity.ConversationDeletion;
import com.dudemaker.entity.Message;
import com.dudemaker.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findBySenderAndReceiverOrderByCreatedAtAsc(
            User sender,
            User receiver
    );

    List<Message> findByReceiverAndReadFalse(User receiver);

    // Return messages visible to the current user.
    // Messages at or before their deletion timestamp stay hidden.
    @Query("""
        SELECT m
        FROM Message m
        JOIN FETCH m.sender
        JOIN FETCH m.receiver
        WHERE (
            (m.sender.id = :user1Id AND m.receiver.id = :user2Id)
            OR
            (m.sender.id = :user2Id AND m.receiver.id = :user1Id)
        )
        AND NOT EXISTS (
            SELECT d.id
            FROM ConversationDeletion d
            WHERE d.user.id = :user1Id
              AND d.otherUser.id = :user2Id
              AND m.createdAt <= d.deletedAt
        )
        ORDER BY m.createdAt ASC
    """)
    List<Message> findConversation(
            @Param("user1Id") Long user1Id,
            @Param("user2Id") Long user2Id
    );

    @Query("""
        SELECT m
        FROM Message m
        WHERE m.sender = :user
           OR m.receiver = :user
        ORDER BY m.createdAt DESC
    """)
    List<Message> findAllUserMessages(
            @Param("user") User user
    );

    // Find chat partners whose latest visible history is available.
    @Query("""
        SELECT DISTINCT
            CASE
                WHEN m.sender.id = :userId
                THEN m.receiver.id
                ELSE m.sender.id
            END
        FROM Message m
        WHERE (m.sender.id = :userId OR m.receiver.id = :userId)
          AND NOT EXISTS (
              SELECT d.id
              FROM ConversationDeletion d
              WHERE d.user.id = :userId
                AND d.otherUser.id =
                    CASE
                        WHEN m.sender.id = :userId
                        THEN m.receiver.id
                        ELSE m.sender.id
                    END
                AND m.createdAt <= d.deletedAt
          )
    """)
    List<Long> findChatPartnerIds(
            @Param("userId") Long userId
    );

    @Query("""
        SELECT m
        FROM Message m
        JOIN FETCH m.sender
        JOIN FETCH m.receiver
        WHERE m.sender.id = :userId
           OR m.receiver.id = :userId
        ORDER BY m.createdAt DESC
    """)
    List<Message> findAllByUserId(
            @Param("userId") Long userId
    );

    @Query("""
        SELECT COUNT(m)
        FROM Message m
        WHERE m.receiver.id = :userId
          AND m.read = false
    """)
    long countUnreadForUser(
            @Param("userId") Long userId
    );

    // Mark received messages in a conversation as read.
    @Modifying
    @Query("""
        UPDATE Message m
        SET m.read = true
        WHERE m.sender.id = :otherUserId
          AND m.receiver.id = :currentUserId
          AND m.read = false
    """)
    int markConversationAsRead(
            @Param("currentUserId") Long currentUserId,
            @Param("otherUserId") Long otherUserId
    );

    // Conversation list: hide only messages at or before
    // this user's deletion timestamp.
    @Query(value = """
        WITH user_messages AS (
            SELECT
                m.id,
                m.sender_id,
                m.receiver_id,
                m.content,
                m.created_at,
                CASE
                    WHEN m.sender_id = :userId
                    THEN m.receiver_id
                    ELSE m.sender_id
                END AS other_id
            FROM public.messages m
            WHERE (
                m.sender_id = :userId
                OR m.receiver_id = :userId
            )
            AND NOT EXISTS (
                SELECT 1
                FROM public.conversation_deletions d
                WHERE d.user_id = :userId
                  AND d.other_user_id =
                      CASE
                          WHEN m.sender_id = :userId
                          THEN m.receiver_id
                          ELSE m.sender_id
                      END
                  AND m.created_at < d.deleted_at
            )
        ),
        latest_messages AS (
            SELECT DISTINCT ON (other_id)
                other_id,
                content,
                created_at,
                id
            FROM user_messages
            ORDER BY other_id, created_at DESC, id DESC
        ),
        unread_messages AS (
            SELECT
                m.sender_id AS other_id,
                COUNT(*) AS unread_count
            FROM public.messages m
            WHERE m.receiver_id = :userId
              AND m.is_read = false
              AND NOT EXISTS (
                  SELECT 1
                  FROM public.conversation_deletions d
                  WHERE d.user_id = :userId
                    AND d.other_user_id = m.sender_id
                    AND m.created_at <= d.deleted_at
              )
            GROUP BY m.sender_id
        )
        SELECT
            lm.other_id AS "userId",
            COALESCE(p.display_name, 'User') AS "displayName",
            p.profile_image_url AS "profileImageUrl",
            lm.content AS "lastMessage",
            lm.created_at AS "lastMessageTime",
            COALESCE(um.unread_count, 0) AS "unreadCount"
        FROM latest_messages lm
        LEFT JOIN unread_messages um
            ON um.other_id = lm.other_id
        LEFT JOIN public.profiles p
            ON p.user_id = lm.other_id
        ORDER BY lm.created_at DESC
        """, nativeQuery = true)
    List<ConversationSummaryView> findConversationSummaries(
            @Param("userId") Long userId
    );

    // Find partners with messages visible to this user.
    @Query("""
        SELECT DISTINCT
            CASE
                WHEN m.sender.id = :userId
                THEN m.receiver.id
                ELSE m.sender.id
            END
        FROM Message m
        WHERE (m.sender.id = :userId OR m.receiver.id = :userId)
          AND NOT EXISTS (
              SELECT d.id
              FROM ConversationDeletion d
              WHERE d.user.id = :userId
                AND d.otherUser.id =
                    CASE
                        WHEN m.sender.id = :userId
                        THEN m.receiver.id
                        ELSE m.sender.id
                    END
                AND m.createdAt <= d.deletedAt
          )
    """)
    List<Long> findVisibleChatPartnerIds(
            @Param("userId") Long userId
    );
}
