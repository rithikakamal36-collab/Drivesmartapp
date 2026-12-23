package com.example.drivesmart.model;

public class TestStatsResponse {
    private boolean success;
    private int completed;
    private double average_score;
    private int this_week;
    private String message;

    public boolean isSuccess() { return success; }
    public int getCompleted() { return completed; }
    public double getAverageScore() { return average_score; }
    public int getThisWeek() { return this_week; }
    public String getMessage() { return message; }
}
