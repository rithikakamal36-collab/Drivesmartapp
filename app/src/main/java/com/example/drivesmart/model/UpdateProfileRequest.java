package com.example.drivesmart.model;

public class UpdateProfileRequest {
    private String user_id;
    private String email;
    private String name;
    private String phone;
    private String license_no;
    private String location;

    public UpdateProfileRequest(String user_id, String email, String name, String phone, String license_no, String location) {
        this.user_id = user_id;
        this.email = email;
        this.name = name;
        this.phone = phone;
        this.license_no = license_no;
        this.location = location;
    }
}
