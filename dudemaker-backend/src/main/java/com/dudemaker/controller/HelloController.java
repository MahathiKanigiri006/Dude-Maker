package com.dudemaker.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/")
    public String home() {
        return "DudeMaker Backend is running!";
    }

    @GetMapping("/api/hello")
    public String hello() {
        return "Hello from DudeMaker Backend!";
    }
}