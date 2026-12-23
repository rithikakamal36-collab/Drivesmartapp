package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class AdminResetPasswordRequest {
    private String email;
    @SerializedName("new_password")
    private String newPassword;

    public AdminResetPasswordRequest(String email, String newPassword) {
        this.email = email;
        this.newPassword = newPassword;
    }
}
