package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class AdminBooking {
    private String id;
    @SerializedName("user_name")
    private String userName;
    private String phone;
    @SerializedName("booking_date")
    private String bookingDate;
    @SerializedName("booking_time")
    private String bookingTime;
    private String status;

    public String getId() {
        return id;
    }

    public String getUserName() {
        return userName;
    }

    public String getPhone() {
        return phone;
    }

    public String getBookingDate() {
        return bookingDate;
    }

    public String getBookingTime() {
        return bookingTime;
    }

    public String getStatus() {
        return status;
    }
}
