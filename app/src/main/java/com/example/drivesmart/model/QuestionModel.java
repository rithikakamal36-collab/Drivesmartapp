package com.example.drivesmart.model;

import java.util.List;

public class QuestionModel {
    private int id;
    private String question_text;
    private String option_a;
    private String option_b;
    private String option_c;
    private String option_d;
    private String correct_option;

    public int getId() { return id; }
    public String getQuestionText() { return question_text; }
    public String getOptionA() { return option_a; }
    public String getOptionB() { return option_b; }
    public String getOptionC() { return option_c; }
    public String getOptionD() { return option_d; }
    public String getCorrectOption() { return correct_option; }
}
