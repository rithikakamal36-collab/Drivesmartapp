package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class BookSlotResponse {
    private boolean success;
    private String message;
    @SerializedName("booking_id")
    private int bookingId;

    public boolean isSuccess() {
        return success;
    }

    public String getMessage() {
        return message;
    }

    public int getBookingId() {
        return bookingId;
    }
}
