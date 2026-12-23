package com.example.drivesmart.model;

public class RescheduleBookingRequest {
    private int booking_id;
    private String email;
    private String new_date;
    private String new_time;
    private String instructor;

    public RescheduleBookingRequest(int booking_id, String email, String new_date, String new_time, String instructor) {
        this.booking_id = booking_id;
        this.email = email;
        this.new_date = new_date;
        this.new_time = new_time;
        this.instructor = instructor;
    }
}
