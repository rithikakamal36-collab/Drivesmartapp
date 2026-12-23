package com.example.drivesmart.model;

public class CancelBookingRequest {
    private int booking_id;
    private String email;

    public CancelBookingRequest(int booking_id, String email) {
        this.booking_id = booking_id;
        this.email = email;
    }
}
