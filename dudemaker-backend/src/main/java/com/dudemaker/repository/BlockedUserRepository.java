package com.dudemaker.repository;

import com.dudemaker.entity.BlockedUser;
import com.dudemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface BlockedUserRepository extends JpaRepository<BlockedUser, Long> {

    List<BlockedUser> findByBlocker(User blocker);

    boolean existsByBlockerAndBlocked(User blocker, User blocked);
    @Query("""
    	    SELECT CASE
    	        WHEN b.blocker.id = :userId
    	        THEN b.blocked.id
    	        ELSE b.blocker.id
    	    END
    	    FROM BlockedUser b
    	    WHERE b.blocker.id = :userId
    	       OR b.blocked.id = :userId
    	""")
    	List<Long> findBlockedUserIds(
    	        @Param("userId") Long userId);
    @Query("""
    	    SELECT COUNT(b)
    	    FROM BlockedUser b
    	    WHERE (b.blocker.id = :userId1 AND b.blocked.id = :userId2)
    	       OR (b.blocker.id = :userId2 AND b.blocked.id = :userId1)
    	""")
    	long countBlockBetweenUsers(
    	        @Param("userId1") Long userId1,
    	        @Param("userId2") Long userId2
    	);
    int deleteByBlockerIdAndBlockedId(
            Long blockerId,
            Long blockedId
    );
    }