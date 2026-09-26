package com.dudemaker.service;

import com.dudemaker.dto.ConversationResponse;
import com.dudemaker.entity.Message;
import com.dudemaker.entity.User;
import com.dudemaker.repository.MessageRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.entity.Notification;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Send a message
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

        Message message = new Message();

        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(content);
        message.setRead(false);
        message.setCreatedAt(LocalDateTime.now());

        Message savedMessage = messageRepository.save(message);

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

    // Get conversation between two users
    public List<Message> getConversation(
            Long currentUserId,
            Long otherUserId) {

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return messageRepository.findConversation(
                currentUser,
                otherUser
        );
    }

    // Get all conversations of a user
    public List<ConversationResponse> getConversations(Long userId) {

        User currentUser = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<Message> messages =
                messageRepository.findAllUserMessages(currentUser);

        Map<Long, ConversationResponse> conversations =
                new LinkedHashMap<>();

        Map<Long, Long> unreadCounts =
                new LinkedHashMap<>();

        for (Message message : messages) {

            User otherUser;

            if (message.getSender().getId().equals(userId)) {
                otherUser = message.getReceiver();
            } else {
                otherUser = message.getSender();
            }

            Long otherUserId = otherUser.getId();

            unreadCounts.putIfAbsent(otherUserId, 0L);

            // Count unread messages
            if (message.getReceiver().getId().equals(userId)
                    && !message.getRead()) {

                unreadCounts.put(
                        otherUserId,
                        unreadCounts.get(otherUserId) + 1
                );
            }

            // First message is the latest message because
            // repository sorts by createdAt DESC
            if (!conversations.containsKey(otherUserId)) {

                conversations.put(
                        otherUserId,
                        new ConversationResponse(
                                otherUserId,
                                message.getContent(),
                                message.getCreatedAt(),
                                0L
                        )
                );
            }
        }

        // Update unread counts
        return conversations.values()
                .stream()
                .map(c -> new ConversationResponse(
                        c.getUserId(),
                        c.getLastMessage(),
                        c.getLastMessageTime(),
                        unreadCounts.getOrDefault(
                                c.getUserId(),
                                0L
                        )
                ))
                .toList();
    }

    // Get unread messages
    public List<Message> getUnreadMessages(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return messageRepository
                .findByReceiverAndReadFalse(user);
    }

    // Save message
    public Message saveMessage(Message message) {
        return messageRepository.save(message);
    }

    // Get message by ID
    public Optional<Message> getMessageById(Long id) {
        return messageRepository.findById(id);
    }

    // Get all messages
    public List<Message> getAllMessages() {
        return messageRepository.findAll();
    }

    // Delete message
    public void deleteMessage(Long id) {
        messageRepository.deleteById(id);
    }
    public void markConversationAsRead(
            Long currentUserId,
            Long otherUserId) {

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<Message> messages =
                messageRepository.findConversation(
                        currentUser,
                        otherUser
                );

        for (Message message : messages) {

            // Only mark messages received by current user
            if (message.getReceiver().getId()
                    .equals(currentUserId)
                    && !message.getRead()) {

                message.setRead(true);
            }
        }

        messageRepository.saveAll(messages);
    }
}