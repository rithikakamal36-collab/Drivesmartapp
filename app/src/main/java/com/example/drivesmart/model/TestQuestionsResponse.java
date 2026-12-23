package com.example.drivesmart.model;

import java.util.List;

public class TestQuestionsResponse {
    private boolean success;
    private List<QuestionModel> questions;
    private String message;

    public boolean isSuccess() { return success; }
    public List<QuestionModel> getQuestions() { return questions; }
    public String getMessage() { return message; }
}
