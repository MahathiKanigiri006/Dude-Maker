package com.dudemaker.repository;

import com.dudemaker.dto.BlockedProfileView;
import com.dudemaker.dto.ChatUserView;
import com.dudemaker.entity.Profile;
import com.dudemaker.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProfileRepository extends JpaRepository<Profile, Long> {

    Optional<Profile> findByUser(User user);

    Optional<Profile> findByUserId(Long userId);


    // =========================================================
    // CHAT USERS
    // =========================================================

    @Query("""
        SELECT p.user.id AS userId,
               p.displayName AS displayName,
               p.profileImageUrl AS profileImageUrl
        FROM Profile p
        WHERE p.user.id IN :ids
    """)
    List<ChatUserView> findChatUsers(
            @Param("ids") Collection<Long> ids
    );


    // =========================================================
    // SINGLE CHAT USER
    // =========================================================

    @Query("""
        SELECT p.user.id AS userId,
               p.displayName AS displayName,
               p.profileImageUrl AS profileImageUrl
        FROM Profile p
        WHERE p.user.id = :id
    """)
    Optional<ChatUserView> findChatUser(
            @Param("id") Long id
    );


    // =========================================================
    // BLOCKED PROFILES
    // =========================================================

    @Query("""
        SELECT p.user.id AS userId,
               p.displayName AS displayName,
               p.age AS age,
               p.locationText AS locationText,
               p.profileImageUrl AS profileImageUrl
        FROM Profile p
        WHERE p.user.id IN :ids
    """)
    List<BlockedProfileView> findBlockedProfiles(
            @Param("ids") Collection<Long> ids
    );


    // =========================================================
    // NEARBY USERS - POSTGIS
    // =========================================================

    @Query(value = """
        SELECT
            p.user_id AS "userId",
            p.display_name AS "displayName",
            p.age AS "age",
            p.gender AS "gender",
            p.college AS "college",
            p.location_text AS "locationText",
            p.interests::text AS "interests",
            p.profile_image_url AS "profileImageUrl",

            (
                extensions.ST_Distance(
                    p.location,
                    me.location
                ) / 1000.0
            )::double precision AS "distanceKm"

        FROM public.profiles p

        CROSS JOIN (
            SELECT location
            FROM public.profiles
            WHERE user_id = :currentUserId
            LIMIT 1
        ) me

        WHERE p.location IS NOT NULL
          AND me.location IS NOT NULL

          AND p.user_id <> :currentUserId

          AND extensions.ST_DWithin(
              p.location,
              me.location,
              :radiusMeters
          )

          AND NOT EXISTS (
              SELECT 1
              FROM public.blocked_users b
              WHERE
                  (
                      b.blocker_id = :currentUserId
                      AND b.blocked_id = p.user_id
                  )
                  OR
                  (
                      b.blocker_id = p.user_id
                      AND b.blocked_id = :currentUserId
                  )
          )

        ORDER BY
            extensions.ST_Distance(
                p.location,
                me.location
            )

    """, nativeQuery = true)
    List<NearbyUserView> findNearbyUsers(
            @Param("currentUserId") Long currentUserId,
            @Param("radiusMeters") double radiusMeters
    );


    // =========================================================
    // SYNC POSTGIS LOCATION
    // =========================================================

    @Modifying
    @Query(value = """
        UPDATE public.profiles
        SET location =
            extensions.ST_SetSRID(
                extensions.ST_MakePoint(
                    :longitude,
                    :latitude
                ),
                4326
            )::extensions.geography
        WHERE user_id = :userId
    """, nativeQuery = true)
    int updatePostgisLocation(
            @Param("userId") Long userId,
            @Param("latitude") BigDecimal latitude,
            @Param("longitude") BigDecimal longitude
    );

}