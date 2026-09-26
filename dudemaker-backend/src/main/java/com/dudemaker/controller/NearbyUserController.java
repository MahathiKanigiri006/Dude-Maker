package com.dudemaker.controller;

import com.dudemaker.dto.NearbyUserResponse;
import com.dudemaker.service.NearbyUserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/nearby")
public class NearbyUserController {

    private final NearbyUserService nearbyUserService;

    public NearbyUserController(NearbyUserService nearbyUserService) {
        this.nearbyUserService = nearbyUserService;
    }

    @GetMapping
    public ResponseEntity<List<NearbyUserResponse>> getNearbyUsers(
            @RequestParam(defaultValue = "10") Double radius) {

        return ResponseEntity.ok(
                nearbyUserService.getNearbyUsers(radius)
        );
    }
}