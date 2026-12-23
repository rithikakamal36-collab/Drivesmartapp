package com.example.drivesmart;

import android.graphics.Typeface;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

import java.util.ArrayList;
import java.util.List;

public class activity_test extends AppCompatActivity {

    private LinearLayout questionsContainer;
    private TextView tvProgressCount;
    private ProgressBar testProgressBar;
    private final List<RadioGroup> radioGroups = new ArrayList<>();

    // 30 Road Rules Questions
    String[] questions = {
            "1. What is the standard speed limit in a residential area?",
            "2. When are you allowed to pass a vehicle on the right?",
            "3. What should you do when approaching a flashing red traffic light?",
            "4. A solid white line on the right edge of the highway is called:",
            "5. What is the meaning of a yellow diamond-shaped sign?",
            "6. When should you dim your high-beam headlights?",
            "7. What does 'yielding the right-of-way' mean?",
            "8. What is the 'two-second rule' primarily used for?",
            "9. When must you use your turn signal?",
            "10. What is the legal BAC limit for drivers 21 and older?",
            "11. What should you do if your vehicle hydroplanes?",
            "12. When entering a roundabout, you should yield to:",
            "13. A 'No U-Turn' sign is what shape and color?",
            "14. What does a double solid yellow line mean?",
            "15. When can you legally turn right on a red light?",
            "16. What is the purpose of an HOV lane?",
            "17. What should you do if an emergency vehicle approaches with sirens?",
            "18. How far from a fire hydrant should you park?",
            "19. What does a pedestrian crosswalk look like?",
            "20. When are roads most slippery?",
            "21. What should you do at a railroad crossing with flashing lights?",
            "22. What is the meaning of a 'Merge' sign?",
            "23. When can you cross a single broken white line?",
            "24. What should you do if you miss your exit on a highway?",
            "25. What is the safest way to enter a freeway?",
            "26. When must you yield to a school bus with flashing red lights?",
            "27. What is the primary cause of rear-end collisions?",
            "28. What should you do before changing lanes?",
            "29. What does a green arrow pointing right mean?",
            "30. What should you do if you have a tire blowout?"
    };

    String[][] options = {
            {"20 mph", "30 mph", "40 mph", "50 mph"},
            {"Never", "On a one-way street", "When the vehicle ahead is turning left", "Both B and C"},
            {"Slow down and proceed", "Stop and wait for green", "Stop, then proceed when safe", "Ignore it"},
            {"Fog line", "Center line", "Stop line", "Bicycle lane"},
            {"Stop sign", "Warning sign", "Yield sign", "Guide sign"},
            {"In heavy rain", "Within 500 feet of an oncoming vehicle", "Only at night", "In well-lit areas"},
            {"Speeding up to merge", "Letting others go first", "Taking your turn", "Honking to warn others"},
            {"Measuring speed", "Following distance", "Braking time", "Parking distance"},
            {"Only in traffic", "Whenever you change direction", "Only at intersections", "Never"},
            {"0.05%", "0.08%", "0.10%", "0.02%"},
            {"Brake hard", "Accelerate", "Steer straight and ease off gas", "Turn sharply"},
            {"Traffic entering", "Traffic already in the circle", "Pedestrians only", "Bicycles only"},
            {"Yellow triangle", "Red circle with a slash", "Blue square", "White rectangle"},
            {"Passing allowed", "Passing prohibited from both sides", "Passing allowed on one side", "HOV only"},
            {"Never", "After stopping and yielding to traffic", "Always", "Only if it is daytime"},
            {"Heavy trucks", "High occupancy vehicles", "Emergency only", "Slow traffic"},
            {"Speed up", "Pull over to the right and stop", "Stay in your lane", "Follow it closely"},
            {"5 feet", "10 feet", "15 feet", "20 feet"},
            {"Yellow lines", "White stripes", "No markings", "Green paint"},
            {"After a heavy rain", "Just after it starts to rain", "In the morning", "At night"},
            {"Speed up to cross", "Stop and wait for lights to stop", "Proceed if no train is visible", "Slow down"},
            {"Traffic merging from side", "Stop ahead", "End of road", "Dead end"},
            {"Never", "When changing lanes", "Always", "Only in emergencies"},
            {"Back up on the shoulder", "Turn around", "Proceed to the next exit", "Stop immediately"},
            {"Stop and wait", "Match the speed of freeway traffic", "Drive slowly", "Honk before merging"},
            {"Always", "Only if on your side of road", "Never", "Depends on traffic"},
            {"Following too closely", "Speeding", "Texting", "Bad weather"},
            {"Check mirrors and blind spot", "Just turn the wheel", "Honk your horn", "Speed up"},
            {"Stop", "Yield", "Protected turn in that direction", "Proceed with caution"},
            {"Brake hard", "Grip steering wheel firmly and ease off gas", "Turn sharply", "Accelerate"}
    };

    int[] correctAnswers = {1, 3, 2, 0, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 0, 1, 2, 1, 0, 0, 0, 2, 1};

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_test);

        questionsContainer = findViewById(R.id.questionsContainer);
        tvProgressCount = findViewById(R.id.tvProgressCount);
        testProgressBar = findViewById(R.id.testProgressBar);
        Button btnSubmitTest = findViewById(R.id.btnSubmitTest);
        View btnBack = findViewById(R.id.btnBack);

        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        displayAllQuestions();

        if (btnSubmitTest != null) {
            btnSubmitTest.setOnClickListener(v -> calculateScore());
        }
    }

    private void displayAllQuestions() {
        for (int i = 0; i < questions.length; i++) {
            CardView card = new CardView(this);
            LinearLayout.LayoutParams cardParams = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
            );
            cardParams.setMargins(0, 0, 0, dpToPx(16));
            card.setLayoutParams(cardParams);
            card.setRadius(dpToPx(16));
            card.setCardElevation(dpToPx(2));
            card.setUseCompatPadding(true);

            LinearLayout cardContent = new LinearLayout(this);
            cardContent.setOrientation(LinearLayout.VERTICAL);
            cardContent.setPadding(dpToPx(16), dpToPx(16), dpToPx(16), dpToPx(16));
            card.addView(cardContent);

            LinearLayout qHeader = new LinearLayout(this);
            qHeader.setOrientation(LinearLayout.HORIZONTAL);
            qHeader.setGravity(Gravity.TOP);
            cardContent.addView(qHeader);

            TextView tvNum = new TextView(this);
            tvNum.setText(String.valueOf(i + 1));
            tvNum.setGravity(Gravity.CENTER);
            tvNum.setTextColor(ContextCompat.getColor(this, android.R.color.darker_gray));
            tvNum.setTextSize(12);
            tvNum.setBackground(ContextCompat.getDrawable(this, R.drawable.circle_icon_bg));
            
            LinearLayout.LayoutParams numParams = new LinearLayout.LayoutParams(dpToPx(28), dpToPx(28));
            numParams.setMargins(0, 0, dpToPx(12), 0);
            tvNum.setLayoutParams(numParams);
            qHeader.addView(tvNum);

            TextView tvQuestion = new TextView(this);
            tvQuestion.setText(questions[i]);
            tvQuestion.setTextSize(16);
            tvQuestion.setTypeface(null, Typeface.BOLD);
            tvQuestion.setTextColor(ContextCompat.getColor(this, android.R.color.black));
            tvQuestion.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
            qHeader.addView(tvQuestion);

            RadioGroup rg = new RadioGroup(this);
            rg.setOrientation(RadioGroup.VERTICAL);
            rg.setPadding(0, dpToPx(16), 0, 0);
            
            for (int j = 0; j < 4; j++) {
                RadioButton rb = new RadioButton(this);
                rb.setText(options[i][j]);
                rb.setId(View.generateViewId());
                rb.setPadding(dpToPx(12), dpToPx(12), dpToPx(12), dpToPx(12));
                rb.setButtonDrawable(null);
                rb.setBackgroundResource(R.drawable.bg_option_button);
                rb.setCompoundDrawablesWithIntrinsicBounds(R.drawable.circle_white_30, 0, 0, 0);
                rb.setCompoundDrawablePadding(dpToPx(12));
                
                LinearLayout.LayoutParams rbParams = new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                );
                rbParams.setMargins(0, 0, 0, dpToPx(8));
                rb.setLayoutParams(rbParams);
                rg.addView(rb);
            }
            
            cardContent.addView(rg);
            radioGroups.add(rg);
            rg.setOnCheckedChangeListener((group, checkedId) -> updateProgress());
            questionsContainer.addView(card);
        }
    }

    private void updateProgress() {
        int answeredCount = 0;
        for (RadioGroup rg : radioGroups) {
            if (rg.getCheckedRadioButtonId() != -1) {
                answeredCount++;
            }
        }
        tvProgressCount.setText(answeredCount + "/30");
        testProgressBar.setProgress(answeredCount);
    }

    private void calculateScore() {
        int score = 0;
        int answeredCount = 0;

        for (int i = 0; i < questions.length; i++) {
            RadioGroup rg = radioGroups.get(i);
            int selectedId = rg.getCheckedRadioButtonId();
            
            if (selectedId != -1) {
                answeredCount++;
                View selectedRb = rg.findViewById(selectedId);
                int index = rg.indexOfChild(selectedRb);
                if (index == correctAnswers[i]) {
                    score++;
                }
            }
        }

        if (answeredCount < questions.length) {
            Toast.makeText(this, "Please answer all questions before submitting. (" + answeredCount + "/30)", Toast.LENGTH_SHORT).show();
        } else {
            Toast.makeText(this, "Test Completed. Final Score: " + score + " / " + questions.length, Toast.LENGTH_LONG).show();
            finish();
        }
    }

    private int dpToPx(int dp) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, dp, getResources().getDisplayMetrics());
    }
}
