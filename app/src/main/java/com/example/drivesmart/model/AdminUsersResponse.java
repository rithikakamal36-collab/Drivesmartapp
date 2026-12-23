package com.example.drivesmart.model;

import java.util.List;

public class AdminUsersResponse {
    private boolean success;
    private List<AdminUser> users;

    public boolean isSuccess() {
        return success;
    }

    public List<AdminUser> getUsers() {
        return users;
    }
}
