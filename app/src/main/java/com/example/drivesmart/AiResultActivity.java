package com.example.drivesmart;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class AiResultActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ai_result);

        TextView tvStatus = findViewById(R.id.tvPredictionStatus);
        TextView tvConfidence = findViewById(R.id.tvConfidence);
        TextView tvDescription = findViewById(R.id.tvDescription);
        TextView tvScoreVal = findViewById(R.id.tvScoreVal);
        TextView tvTestType = findViewById(R.id.tvTestType);
        
        Button btnBack = findViewById(R.id.btnBackToHome);
        // ImageView ivIcon = findViewById(R.id.ivResultIcon); // Removed from new layout

        // Get data from intent
        String prediction = getIntent().getStringExtra("PREDICTION"); 
        float confidence = getIntent().getFloatExtra("CONFIDENCE", 0.0f);
        int score = getIntent().getIntExtra("SCORE", 0);
        int total = getIntent().getIntExtra("TOTAL_QUESTIONS", 0);
        String testTitle = getIntent().getStringExtra("TEST_TYPE");

        // Set Score Text
        tvScoreVal.setText(score + "/" + total);
        if (testTitle != null) {
            tvTestType.setText(testTitle);
        }

        // Format confidence to percentage
        int percentage = (int) (confidence * 100);

        if ("PASS".equalsIgnoreCase(prediction)) {
            tvStatus.setText("ELIGIBLE");
            tvStatus.setTextColor(Color.parseColor("#4CAF50")); // Green
            tvConfidence.setBackgroundResource(R.drawable.bg_status_confirmed); // Reusing confirmed bg/color if avail, or just text color
            tvDescription.setText("Excellent work! Your performance indicates you are ready for the driver's license test.");
        } else {
            tvStatus.setText("NOT ELIGIBLE");
            tvStatus.setTextColor(Color.parseColor("#F44336")); // Red
            tvDescription.setText("We recommend more practice. Review the road rules and try again to improve your score.");
        }

        tvConfidence.setText("AI Confidence: " + percentage + "%");

        btnBack.setOnClickListener(v -> {
            Intent intent = new Intent(AiResultActivity.this, User_homepage.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finish();
        });
    }
}
