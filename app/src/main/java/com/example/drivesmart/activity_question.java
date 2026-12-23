package com.example.drivesmart;

import android.content.SharedPreferences;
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

import com.example.drivesmart.model.ActionResponse;
import com.example.drivesmart.model.QuestionModel;
import com.example.drivesmart.model.SaveTestResultRequest;
import com.example.drivesmart.model.TestQuestionsResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class activity_question extends AppCompatActivity {

    private LinearLayout questionsContainer;
    private TextView tvProgressCount;
    private ProgressBar testProgressBar;
    private final List<RadioGroup> radioGroups = new ArrayList<>();
    private List<QuestionModel> questionList = new ArrayList<>();
    
    private int testId;
    private String testTitle;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_question);

        questionsContainer = findViewById(R.id.questionsContainer);
        tvProgressCount = findViewById(R.id.tvProgressCount);
        testProgressBar = findViewById(R.id.testProgressBar);
        Button btnSubmitTest = findViewById(R.id.btnSubmitTest);
        View btnBack = findViewById(R.id.btnBack);
        TextView tvTitle = findViewById(R.id.tvTestTitle);
        
        // Retrieve Intent Data
        testId = getIntent().getIntExtra("TEST_ID", 1); // Default to 1
        testTitle = getIntent().getStringExtra("TEST_TITLE");
        
        if (testTitle != null && tvTitle != null) {
            tvTitle.setText(testTitle);
        }

        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        fetchQuestions(testId);

        if (btnSubmitTest != null) {
            btnSubmitTest.setOnClickListener(v -> calculateScore());
        }
    }

    private void fetchQuestions(int id) {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        apiService.getTestQuestions(id).enqueue(new Callback<TestQuestionsResponse>() {
            @Override
            public void onResponse(Call<TestQuestionsResponse> call, Response<TestQuestionsResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    questionList = response.body().getQuestions();
                    if (questionList != null && !questionList.isEmpty()) {
                        displayAllQuestions();
                    } else {
                        Toast.makeText(activity_question.this, "No questions found for this test.", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(activity_question.this, "Failed to load questions.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<TestQuestionsResponse> call, Throwable t) {
                Toast.makeText(activity_question.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void displayAllQuestions() {
        // Clear existing views if any
        questionsContainer.removeAllViews();
        radioGroups.clear();
        
        testProgressBar.setMax(questionList.size());
        tvProgressCount.setText("0/" + questionList.size());

        for (int i = 0; i < questionList.size(); i++) {
            QuestionModel q = questionList.get(i);
            
            // Create CardView for each question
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

            // Question Header (Number + Text)
            LinearLayout qHeader = new LinearLayout(this);
            qHeader.setOrientation(LinearLayout.HORIZONTAL);
            qHeader.setGravity(Gravity.TOP);
            cardContent.addView(qHeader);

            // Circular Number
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

            // Question Text
            TextView tvQuestion = new TextView(this);
            tvQuestion.setText(q.getQuestionText());
            tvQuestion.setTextSize(16);
            tvQuestion.setTypeface(null, Typeface.BOLD);
            tvQuestion.setTextColor(ContextCompat.getColor(this, android.R.color.black));
            tvQuestion.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
            qHeader.addView(tvQuestion);

            // Options Group
            RadioGroup rg = new RadioGroup(this);
            rg.setOrientation(RadioGroup.VERTICAL);
            rg.setPadding(0, dpToPx(16), 0, 0);
            
            String[] opts = {q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD()};
            
            for (int j = 0; j < 4; j++) {
                RadioButton rb = new RadioButton(this);
                rb.setText(opts[j]); // Assuming optionA etc are just text
                rb.setId(View.generateViewId());
                rb.setPadding(dpToPx(12), dpToPx(12), dpToPx(12), dpToPx(12));
                rb.setButtonDrawable(null); 
                rb.setBackgroundResource(R.drawable.bg_option_button);
                
                // Add compound drawable for the circle icon on the left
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
            
            // Update progress when any option is clicked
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
        tvProgressCount.setText(answeredCount + "/" + questionList.size());
        testProgressBar.setProgress(answeredCount);
    }

    private void calculateScore() {
        int score = 0;
        int answeredCount = 0;
        
        // Map option usage to A, B, C, D string if needed, depending on how correct_option is stored.
        // Assuming database stores "A", "B", "C", "D" or the actual text.
        // Usually it's safer to store text or index. 
        // Let's assume the DB 'correct_option' holds "A", "B", "C", or "D".
        
        for (int i = 0; i < questionList.size(); i++) {
            RadioGroup rg = radioGroups.get(i);
            int selectedId = rg.getCheckedRadioButtonId();
            
            if (selectedId != -1) {
                answeredCount++;
                View selectedRb = rg.findViewById(selectedId);
                int index = rg.indexOfChild(selectedRb); // 0 = A, 1 = B, 2 = C, 3 = D
                
                String correct = questionList.get(i).getCorrectOption(); // e.g., "A"
                // Convert index to string
                String selectedOption = "";
                if (index == 0) selectedOption = "A";
                else if (index == 1) selectedOption = "B";
                else if (index == 2) selectedOption = "C";
                else if (index == 3) selectedOption = "D";
                
                if (correct.equalsIgnoreCase(selectedOption)) {
                    score++;
                }
            }
        }

        if (answeredCount < questionList.size()) {
            Toast.makeText(this, "Please answer all questions before submitting. (" + answeredCount + "/" + questionList.size() + ")", Toast.LENGTH_SHORT).show();
        } else {
           submitScore(score);
        }
    }
    
    private void submitScore(int score) {
        SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
        String email = prefs.getString("user_email", "");
        
        // Save score locally for prediction reference
        SharedPreferences.Editor editor = prefs.edit();
        if (testId == 1) { // Traffic
            editor.putInt("traffic_rules_score", score);
        } else if (testId == 2) { // Road Rules
            editor.putInt("road_rules_score", score);
        }
        editor.apply();

        if (email.isEmpty()) {
             checkAndPredict(prefs, score);
             Toast.makeText(this, "Test Completed. Final Score: " + score + ". Login to save.", Toast.LENGTH_LONG).show();
             // Delay finish to allow prediction toast? keeping simple for now
             finish();
             return;
        }

        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        SaveTestResultRequest request = new SaveTestResultRequest(email, testId, score);
        
        int finalScore = score;
        apiService.saveTestResult(request).enqueue(new Callback<ActionResponse>() {
            @Override
            public void onResponse(Call<ActionResponse> call, Response<ActionResponse> response) {
                 checkAndPredict(prefs, finalScore);
                 Toast.makeText(activity_question.this, "Test Completed. Final Score: " + finalScore, Toast.LENGTH_LONG).show();
                 finish();
            }

            @Override
            public void onFailure(Call<ActionResponse> call, Throwable t) {
                checkAndPredict(prefs, finalScore);
                Toast.makeText(activity_question.this, "Score submitted (offline). Score: " + finalScore, Toast.LENGTH_SHORT).show();
                finish();
            }
        });
    }
    private void checkAndPredict(SharedPreferences prefs, int currentScore) {
        int trafficScore = prefs.getInt("traffic_rules_score", -1);
        int roadScore = prefs.getInt("road_rules_score", -1);

        if (trafficScore != -1 && roadScore != -1) {
            callPredictionApi(roadScore, trafficScore, currentScore);
        }
    }
    private void callPredictionApi(int roadScore, int trafficScore, int currentScore) {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        com.example.drivesmart.model.PredictionRequest request = new com.example.drivesmart.model.PredictionRequest(roadScore, trafficScore);

        apiService.predictResult(request).enqueue(new Callback<com.example.drivesmart.model.PredictionResponse>() {
            @Override
            public void onResponse(Call<com.example.drivesmart.model.PredictionResponse> call, Response<com.example.drivesmart.model.PredictionResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    String prediction = response.body().getPrediction();
                    float confidence = response.body().getConfidence();
                    
                    runOnUiThread(() -> {
                        android.content.Intent intent = new android.content.Intent(activity_question.this, AiResultActivity.class);
                        intent.putExtra("PREDICTION", prediction);
                        intent.putExtra("CONFIDENCE", confidence);
                        // Pass score details so user can see their "old result" info
                        intent.putExtra("SCORE", currentScore);
                        intent.putExtra("TOTAL_QUESTIONS", questionList.size());
                        intent.putExtra("TEST_TYPE", testTitle);
                        startActivity(intent);
                        finish();
                    });
                } else {
                    android.util.Log.e("PredictError", "Response not successful: " + response.code());
                }
            }

            @Override
            public void onFailure(Call<com.example.drivesmart.model.PredictionResponse> call, Throwable t) {
                android.util.Log.e("PredictError", "Network error", t);
            }
        });
    }

    private int dpToPx(int dp) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, dp, getResources().getDisplayMetrics());
    }
}
