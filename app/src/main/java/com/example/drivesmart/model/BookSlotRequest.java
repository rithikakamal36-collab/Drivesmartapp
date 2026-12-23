package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class BookSlotRequest {
    private String name;
    private String email;
    private String date;
    private String time;
    private String instructor;
    private String vehicle;

    public BookSlotRequest(String name, String email, String date, String time, String instructor, String vehicle) {
        this.name = name;
        this.email = email;
        this.date = date;
        this.time = time;
        this.instructor = instructor;
        this.vehicle = vehicle;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getDate() {
        return date;
    }

    public String getTime() {
        return time;
    }

    public String getInstructor() {
        return instructor;
    }

    public String getVehicle() {
        return vehicle;
    }
}
