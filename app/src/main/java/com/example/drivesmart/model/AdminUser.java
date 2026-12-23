package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class AdminUser {
    private String id;
    private String name;
    private String email;
    private String phone;
    private String role;

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getRole() {
        return role;
    }
}
