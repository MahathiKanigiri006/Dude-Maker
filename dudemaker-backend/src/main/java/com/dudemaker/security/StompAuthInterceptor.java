package com.dudemaker.security;

import com.dudemaker.entity.User;
import com.dudemaker.repository.UserRepository;
import com.dudemaker.security.JwtService;

import java.util.List;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
public class StompAuthInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public StompAuthInterceptor(
            JwtService jwtService,
            UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {

        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(
                        message,
                        StompHeaderAccessor.class
                );

        if (accessor == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {

            String header =
                    accessor.getFirstNativeHeader("Authorization");

            if (header == null || !header.startsWith("Bearer ")) {
                throw new MessagingException("Missing token");
            }

            try {
                String token = header.substring(7);

                String email = jwtService.extractEmail(token);

                if (email == null || !jwtService.isTokenValid(token, email)) {
                    throw new MessagingException("Invalid token");
                }

                User user = userRepository.findByEmail(email)
                        .orElseThrow(
                                () -> new MessagingException("User not found")
                        );

                accessor.setUser(
                        new UsernamePasswordAuthenticationToken(
                                String.valueOf(user.getId()),
                                null,
                                List.of()
                        )
                );

            } catch (MessagingException e) {
                throw e;

            } catch (Exception e) {
                throw new MessagingException("Authentication failed", e);
            }
        }

        return message;
    }
}