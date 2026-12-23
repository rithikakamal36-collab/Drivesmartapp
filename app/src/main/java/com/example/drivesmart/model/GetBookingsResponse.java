package com.example.drivesmart.model;

import java.util.List;

public class GetBookingsResponse {
    private boolean success;
    private int count;
    private List<MyBooking> bookings;

    public boolean isSuccess() { return success; }
    public int getCount() { return count; }
    public List<MyBooking> getBookings() { return bookings; }
}
