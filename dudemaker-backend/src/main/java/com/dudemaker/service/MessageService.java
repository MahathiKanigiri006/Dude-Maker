package com.dudemaker.service;

import com.dudemaker.dto.ConversationResponse;
import com.dudemaker.dto.ConversationSummaryView;
import com.dudemaker.entity.Message;
import com.dudemaker.entity.Notification;
import com.dudemaker.entity.User;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.MessageRepository;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final BlockedUserRepository blockedUserRepository;
    private final ProfileRepository profileRepository;

    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            BlockedUserRepository blockedUserRepository,
            ProfileRepository profileRepository) {

        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.blockedUserRepository = blockedUserRepository;
        this.profileRepository = profileRepository;
    }

    // =====================================================
    // Send a message
    // =====================================================

    @Transactional
    public Message sendMessage(
            Long senderId,
            Long receiverId,
            String content) {

        User sender = userRepository.findById(senderId)
                .orElseThrow(() ->
                        new RuntimeException("Sender not found"));

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() ->
                        new RuntimeException("Receiver not found"));

        boolean senderBlockedReceiver =
                blockedUserRepository.existsByBlockerAndBlocked(
                        sender,
                        receiver
                );

        boolean receiverBlockedSender =
                blockedUserRepository.existsByBlockerAndBlocked(
                        receiver,
                        sender
                );

        if (senderBlockedReceiver || receiverBlockedSender) {
            throw new RuntimeException(
                    "Messaging is not allowed because one user has blocked the other"
            );
        }

        Message message = new Message();

        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(content);
        message.setRead(false);
        message.setCreatedAt(LocalDateTime.now());

        Message savedMessage =
                messageRepository.save(message);

        Notification notification = new Notification();

        notification.setUser(receiver);
        notification.setActorUser(sender);
        notification.setType("MESSAGE");
        notification.setTitle("New Message");
        notification.setMessage(
                sender.getEmail() + " sent you a message"
        );
        notification.setRead(false);
        notification.setPending(false);

        notificationService.createNotification(notification);

        return savedMessage;
    }

    // =====================================================
    // Get conversation between two users
    // =====================================================

    public List<Message> getConversation(
            Long currentUserId,
            Long otherUserId) {

        User currentUser =
                userRepository.findById(currentUserId)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        User otherUser =
                userRepository.findById(otherUserId)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        /*
         * Optimized:
         * Repository now accepts IDs and JOIN FETCHes
         * sender + receiver in the same query.
         */
        return messageRepository.findConversation(
                currentUser.getId(),
                otherUser.getId()
        );
    }

    // =====================================================
    // Get all conversations of a user
    // =====================================================

    @Transactional(readOnly = true)
    public List<ConversationResponse> getConversations(
            Long userId) {

        List<ConversationSummaryView> summaries =
                messageRepository.findConversationSummaries(
                        userId
                );

        return summaries.stream()
                .map(s -> new ConversationResponse(
                        s.getUserId(),
                        s.getDisplayName(),
                        s.getProfileImageUrl(),
                        s.getLastMessage(),
                        s.getLastMessageTime(),
                        s.getUnreadCount()
                ))
                .toList();
    }

    // =====================================================
    // Get unread messages
    // =====================================================

    public List<Message> getUnreadMessages(
            Long userId) {

        User user =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        return messageRepository
                .findByReceiverAndReadFalse(user);
    }

    // =====================================================
    // Unread count
    // =====================================================

    public long countUnread(Long userId) {

        return messageRepository
                .countUnreadForUser(userId);
    }

    // =====================================================
    // Save message
    // =====================================================

    public Message saveMessage(Message message) {

        return messageRepository.save(message);
    }

    // =====================================================
    // Get message by ID
    // =====================================================

    public Optional<Message> getMessageById(Long id) {

        return messageRepository.findById(id);
    }

    // =====================================================
    // Get all messages
    // =====================================================

    public List<Message> getAllMessages() {

        return messageRepository.findAll();
    }

    // =====================================================
    // Delete message
    // =====================================================

    public void deleteMessage(Long id) {

        messageRepository.deleteById(id);
    }

    // =====================================================
    // Mark conversation as read
    // =====================================================

    @Transactional
    public void markConversationAsRead(
            Long currentUserId,
            Long otherUserId) {

        messageRepository.markConversationAsRead(
                currentUserId,
                otherUserId
        );
    }
}