package com.example.drivesmart.model;

public class AdminLoginResponse {
    private boolean success;
    private String message;
    private Admin admin;

    public boolean isSuccess() {
        return success;
    }

    public String getMessage() {
        return message;
    }

    public Admin getAdmin() {
        return admin;
    }
}
