
package com.dudemaker.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "user_settings",
    uniqueConstraints = @UniqueConstraint(columnNames = "user_email")
)
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false, unique = true)
    private String userEmail;

    private boolean visibility = true;
    private boolean location = true;
    private boolean discovery = true;
    private boolean online = true;

    private boolean msgs = true;
    private boolean conns = true;
    private boolean nearby = true;
    private boolean sound = false;

    public UserSettings() {}

    public Long getId() { return id; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public boolean isVisibility() { return visibility; }
    public void setVisibility(boolean visibility) { this.visibility = visibility; }

    public boolean isLocation() { return location; }
    public void setLocation(boolean location) { this.location = location; }

    public boolean isDiscovery() { return discovery; }
    public void setDiscovery(boolean discovery) { this.discovery = discovery; }

    public boolean isOnline() { return online; }
    public void setOnline(boolean online) { this.online = online; }

    public boolean isMsgs() { return msgs; }
    public void setMsgs(boolean msgs) { this.msgs = msgs; }

    public boolean isConns() { return conns; }
    public void setConns(boolean conns) { this.conns = conns; }

    public boolean isNearby() { return nearby; }
    public void setNearby(boolean nearby) { this.nearby = nearby; }

    public boolean isSound() { return sound; }
    public void setSound(boolean sound) { this.sound = sound; }
}
