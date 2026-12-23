package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class UserResetPasswordRequest {
    private String email;
    @SerializedName("new_password")
    private String newPassword;

    public UserResetPasswordRequest(String email, String newPassword) {
        this.email = email;
        this.newPassword = newPassword;
    }
}
