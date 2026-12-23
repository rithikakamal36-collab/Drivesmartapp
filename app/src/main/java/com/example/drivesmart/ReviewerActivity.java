package com.example.drivesmart;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.drivesmart.model.QuestionModel;
import com.example.drivesmart.model.TestQuestionsResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ReviewerActivity extends AppCompatActivity {

    private RecyclerView rvReviewQuestions;
    private ReviewerAdapter adapter;
    private List<QuestionModel> questionList = new ArrayList<>();
    private int testId;
    private String testTitle;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_reviewer);

        View btnBack = findViewById(R.id.btnBack);
        TextView tvTitle = findViewById(R.id.tvReviewerTitle);
        rvReviewQuestions = findViewById(R.id.rvReviewQuestions);
        Button btnFinishStudy = findViewById(R.id.btnFinishStudy);

        testId = getIntent().getIntExtra("TEST_ID", 1);
        testTitle = getIntent().getStringExtra("TEST_TITLE");

        if (testTitle != null && tvTitle != null) {
            tvTitle.setText(testTitle + " Reviewer");
        }

        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        if (rvReviewQuestions != null) {
            rvReviewQuestions.setLayoutManager(new LinearLayoutManager(this));
            adapter = new ReviewerAdapter(questionList);
            rvReviewQuestions.setAdapter(adapter);
        }

        // Set reviewed status to true immediately when they open the reviewer
        markAsReviewed();

        if (btnFinishStudy != null) {
            btnFinishStudy.setOnClickListener(v -> {
                Toast.makeText(ReviewerActivity.this, "Awesome! You are ready to take the test.", Toast.LENGTH_SHORT).show();
                finish();
            });
        }

        fetchQuestions(testId);
    }

    private void markAsReviewed() {
        SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        editor.putBoolean("reviewed_test_" + testId, true);
        editor.apply();
    }

    private void fetchQuestions(int id) {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        apiService.getTestQuestions(id).enqueue(new Callback<TestQuestionsResponse>() {
            @Override
            public void onResponse(Call<TestQuestionsResponse> call, Response<TestQuestionsResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    List<QuestionModel> list = response.body().getQuestions();
                    if (list != null && !list.isEmpty()) {
                        questionList.clear();
                        questionList.addAll(list);
                        if (adapter != null) {
                            adapter.notifyDataSetChanged();
                        }
                    } else {
                        Toast.makeText(ReviewerActivity.this, "No questions found.", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(ReviewerActivity.this, "Failed to load questions.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<TestQuestionsResponse> call, Throwable t) {
                Toast.makeText(ReviewerActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
