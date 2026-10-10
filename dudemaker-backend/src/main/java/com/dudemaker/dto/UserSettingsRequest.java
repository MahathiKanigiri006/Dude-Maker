
package com.dudemaker.dto;

public record UserSettingsRequest(
    boolean visibility,
    boolean location,
    boolean discovery,
    boolean online,
    boolean msgs,
    boolean conns,
    boolean nearby,
    boolean sound
) {}
