package com.dudemaker.service;
import org.springframework.transaction.annotation.Transactional;
import com.dudemaker.entity.BlockedUser;
import com.dudemaker.entity.User;
import com.dudemaker.repository.BlockedUserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BlockedUserService {

    private final BlockedUserRepository blockedUserRepository;

    public BlockedUserService(BlockedUserRepository blockedUserRepository) {
        this.blockedUserRepository = blockedUserRepository;
    }

    public BlockedUser blockUser(BlockedUser blockedUser) {
        return blockedUserRepository.save(blockedUser);
    }

    public List<BlockedUser> getBlockedUsers(User blocker) {
        return blockedUserRepository.findByBlocker(blocker);
    }

    public boolean isBlocked(User blocker, User blocked) {
        return blockedUserRepository.existsByBlockerAndBlocked(blocker, blocked);
    }

    public Optional<BlockedUser> getBlockedUserById(Long id) {
        return blockedUserRepository.findById(id);
    }

    public List<BlockedUser> getAllBlockedUsers() {
        return blockedUserRepository.findAll();
    }

    @Transactional
    public int unblockUser(
            Long blockerId,
            Long blockedId) {

        return blockedUserRepository
                .deleteByBlockerIdAndBlockedId(
                        blockerId,
                        blockedId
                );
    }
}