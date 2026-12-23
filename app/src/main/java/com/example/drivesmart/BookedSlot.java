package com.example.drivesmart;

public class BookedSlot {
    private String studentName;
    private String email;
    private String phone;
    private String status;

    public BookedSlot(String studentName, String email, String phone, String status) {
        this.studentName = studentName;
        this.email = email;
        this.phone = phone;
        this.status = status;
    }

    public String getStudentName() {
        return studentName;
    }

    public String getEmail() {
        return email;
    }

    public String getContact() {
        return phone;
    }

    public String getPhone() {
        return phone;
    }

    public String getStatus() {
        return status;
    }
}
