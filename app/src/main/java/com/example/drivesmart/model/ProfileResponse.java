package com.example.drivesmart.model;

public class ProfileResponse {
    private boolean success;
    private Profile profile;
    private String message;

    public boolean isSuccess() { return success; }
    public Profile getProfile() { return profile; }
    public String getMessage() { return message; }
}
