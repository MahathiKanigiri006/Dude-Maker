
package com.dudemaker.service;

import com.dudemaker.dto.ConversationResponse;
import com.dudemaker.dto.ConversationSummaryView;
import com.dudemaker.entity.ConversationDeletion;
import com.dudemaker.entity.Message;
import com.dudemaker.entity.Notification;
import com.dudemaker.entity.User;
import com.dudemaker.repository.BlockedUserRepository;
import com.dudemaker.repository.ConversationDeletionRepository;
import com.dudemaker.repository.MessageRepository;
import com.dudemaker.repository.ProfileRepository;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.entity.UserSettings;
import com.dudemaker.repository.UserSettingsRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    private final ConversationDeletionRepository conversationDeletionRepository;
    private final UserSettingsRepository userSettingsRepository;
    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            BlockedUserRepository blockedUserRepository,
            ProfileRepository profileRepository,
            ConversationDeletionRepository conversationDeletionRepository,
            UserSettingsRepository userSettingsRepository) {

        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.blockedUserRepository = blockedUserRepository;
        this.profileRepository = profileRepository;
        this.conversationDeletionRepository = conversationDeletionRepository;
        this.userSettingsRepository = userSettingsRepository;
    }

    // Send a message.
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
                        sender, receiver
                );

        boolean receiverBlockedSender =
                blockedUserRepository.existsByBlockerAndBlocked(
                        receiver, sender
                );

        if (senderBlockedReceiver || receiverBlockedSender) {
            throw new RuntimeException(
                    "Messaging is not allowed because one user has blocked the other"
            );
        }

        // Do not remove or update either user's deletion record.
        // The repository queries use deletedAt to hide old messages
        // while allowing messages sent after deletion to appear.


		LocalDateTime messageTime = LocalDateTime.now();
		
		Message message = new Message();
		message.setSender(sender);
		message.setReceiver(receiver);
		message.setContent(content);
		message.setRead(false);
		message.setCreatedAt(messageTime);
		
		Message savedMessage = messageRepository.save(message);



        // Check whether the receiver allows new-message notifications.
        boolean notificationsEnabled = receiver.getEmail() != null
                && userSettingsRepository
                        .findByUserEmail(receiver.getEmail())
                        .map(UserSettings::isMsgs)
                        .orElse(true);

        // Send the message regardless of the notification preference.
        // Only notification creation is controlled by the setting.
        if (notificationsEnabled) {
            Notification notification = new Notification();
            notification.setUser(receiver);
            notification.setActorUser(sender);
            notification.setType("MESSAGE");
            notification.setTitle("New Message");

            String senderName = profileRepository
                    .findChatUser(sender.getId())
                    .map(com.dudemaker.dto.ChatUserView::getDisplayName)
                    .filter(name -> name != null && !name.isBlank())
                    .orElse(sender.getEmail().split("@")[0]);

            notification.setMessage(senderName + " sent you a message");
            notification.setRead(false);
            notification.setPending(false);

            notificationService.createNotification(notification);
        }

        return savedMessage;

    }

    // Get visible messages between two users.
    @Transactional(readOnly = true)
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
                currentUser.getId(),
                otherUser.getId()
        );
    }

    // Get all visible conversations for a user.
    @Transactional(readOnly = true)
    public List<ConversationResponse> getConversations(Long userId) {

        List<ConversationSummaryView> summaries =
                messageRepository.findConversationSummaries(userId);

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

    // Get unread messages.
    public List<Message> getUnreadMessages(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return messageRepository.findByReceiverAndReadFalse(user);
    }

    // Unread message count.
    public long countUnread(Long userId) {
        return messageRepository.countUnreadForUser(userId);
    }

    // Save a message entity.
    public Message saveMessage(Message message) {
        return messageRepository.save(message);
    }

    // Get a message by ID.
    public Optional<Message> getMessageById(Long id) {
        return messageRepository.findById(id);
    }

    // Get all messages.
    public List<Message> getAllMessages() {
        return messageRepository.findAll();
    }

    // Delete a message.
    public void deleteMessage(Long id) {
        messageRepository.deleteById(id);
    }

    // Mark a conversation as read.
    @Transactional
    public void markConversationAsRead(
            Long currentUserId,
            Long otherUserId) {

        messageRepository.markConversationAsRead(
                currentUserId,
                otherUserId
        );

        notificationService.markMessageNotificationsAsRead(
                currentUserId,
                otherUserId
        );
    }

    // Delete a conversation only for the current user.
    @Transactional
    public void deleteConversation(
            Long currentUserId,
            Long otherUserId) {

        if (currentUserId.equals(otherUserId)) {
            throw new IllegalArgumentException(
                    "You cannot delete a conversation with yourself"
            );
        }

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        ConversationDeletion deletion = conversationDeletionRepository
                .findByUserAndOtherUser(currentUser, otherUser)
                .orElseGet(ConversationDeletion::new);

        deletion.setUser(currentUser);
        deletion.setOtherUser(otherUser);
        deletion.setDeletedAt(LocalDateTime.now());

        conversationDeletionRepository.save(deletion);
    }
}
