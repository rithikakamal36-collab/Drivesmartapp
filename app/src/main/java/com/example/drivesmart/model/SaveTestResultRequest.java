package com.example.drivesmart.model;

public class SaveTestResultRequest {
    private String email;
    private int test_id;
    private int score;

    public SaveTestResultRequest(String email, int test_id, int score) {
        this.email = email;
        this.test_id = test_id;
        this.score = score;
    }
}
