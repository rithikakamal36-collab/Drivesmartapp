package com.example.drivesmart.model;

import java.util.List;

public class AdminBookingsResponse {
    private boolean success;
    private List<AdminBooking> bookings;

    public boolean isSuccess() {
        return success;
    }

    public List<AdminBooking> getBookings() {
        return bookings;
    }
}
