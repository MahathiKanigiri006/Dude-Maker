package com.dudemaker.controller;

import com.dudemaker.dto.DistanceResponse;
import com.dudemaker.service.DistanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/distance")
public class DistanceController {
    private final DistanceService distanceService;
    public DistanceController(
            DistanceService distanceService) {
        this.distanceService =
                distanceService;
    }
    
    @GetMapping("/{userId}")
    public ResponseEntity<DistanceResponse> getDistance(
            @PathVariable Long userId) {
        return ResponseEntity.ok(
                distanceService.getDistance(userId)
        );
    }
}