package com.example.drivesmart;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.drivesmart.model.TestStatsResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class activity_practice_test extends AppCompatActivity {

    private Button btnStartTraffic, btnStartRules;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_practice_test);

        ImageView ivBack = findViewById(R.id.ivBack);
        btnStartTraffic = findViewById(R.id.btnStartTrafficSignsTest);
        btnStartRules = findViewById(R.id.btnStartRoadRulesTest);
        Button btnReviewTraffic = findViewById(R.id.btnReviewTraffic);
        Button btnReviewRoad = findViewById(R.id.btnReviewRoad);
        BottomNavigationView bottomNav = findViewById(R.id.bottomNav);

        if (ivBack != null) {
            ivBack.setOnClickListener(v -> finish());
        }

        if (btnReviewTraffic != null) {
            btnReviewTraffic.setOnClickListener(v -> {
                Intent intent = new Intent(activity_practice_test.this, ReviewerActivity.class);
                intent.putExtra("TEST_ID", 1);
                intent.putExtra("TEST_TITLE", "Traffic Signs");
                startActivity(intent);
            });
        }

        if (btnReviewRoad != null) {
            btnReviewRoad.setOnClickListener(v -> {
                Intent intent = new Intent(activity_practice_test.this, ReviewerActivity.class);
                intent.putExtra("TEST_ID", 2);
                intent.putExtra("TEST_TITLE", "Road Rules");
                startActivity(intent);
            });
        }

        if (btnStartTraffic != null) {
            btnStartTraffic.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    android.content.SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
                    boolean reviewed = prefs.getBoolean("reviewed_test_1", false);
                    if (!reviewed) {
                        new androidx.appcompat.app.AlertDialog.Builder(activity_practice_test.this)
                            .setTitle("Review Material First")
                            .setMessage("Please review the study questions at least once before starting the test.")
                            .setPositiveButton("Go to Reviewer", (dialog, which) -> {
                                Intent intent = new Intent(activity_practice_test.this, ReviewerActivity.class);
                                intent.putExtra("TEST_ID", 1);
                                intent.putExtra("TEST_TITLE", "Traffic Signs");
                                startActivity(intent);
                            })
                            .setNegativeButton("Cancel", null)
                            .show();
                    } else {
                        Intent intent = new Intent(activity_practice_test.this, activity_question.class);
                        intent.putExtra("TEST_ID", 1); // Assuming 1 is Traffic Signs
                        intent.putExtra("TEST_TITLE", "Traffic Signs Test");
                        startActivity(intent);
                    }
                }
            });
        }

        if (btnStartRules != null) {
            btnStartRules.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    android.content.SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
                    boolean reviewed = prefs.getBoolean("reviewed_test_2", false);
                    if (!reviewed) {
                        new androidx.appcompat.app.AlertDialog.Builder(activity_practice_test.this)
                            .setTitle("Review Material First")
                            .setMessage("Please review the study questions at least once before starting the test.")
                            .setPositiveButton("Go to Reviewer", (dialog, which) -> {
                                Intent intent = new Intent(activity_practice_test.this, ReviewerActivity.class);
                                intent.putExtra("TEST_ID", 2);
                                intent.putExtra("TEST_TITLE", "Road Rules");
                                startActivity(intent);
                            })
                            .setNegativeButton("Cancel", null)
                            .show();
                    } else {
                        Intent intent = new Intent(activity_practice_test.this, activity_question.class);
                        intent.putExtra("TEST_ID", 2); // 2 is Road Rules
                        intent.putExtra("TEST_TITLE", "Road Rules Test");
                        startActivity(intent);
                    }
                }
            });
        }

        Button btnStartFlashcards = findViewById(R.id.btnStartFlashcards);
        if (btnStartFlashcards != null) {
            btnStartFlashcards.setOnClickListener(v -> {
                Intent intent = new Intent(activity_practice_test.this, FlashcardsActivity.class);
                startActivity(intent);
            });
        }

        if (bottomNav != null) {
            bottomNav.setSelectedItemId(R.id.rulesFragment);
            bottomNav.setOnItemSelectedListener(item -> {
                int id = item.getItemId();
                if (id == R.id.homeFragment) {
                    startActivity(new Intent(this, User_homepage.class));
                    finish();
                    return true;
                } else if (id == R.id.bookSlotFragment) {
                    startActivity(new Intent(this, activity_book_slot.class));
                    finish();
                    return true;
                } else if (id == R.id.rulesFragment) {
                    return true;
                } else if (id == R.id.myBookingsFragment) {
                    Intent intent = new Intent(this, User_homepage.class);
                    intent.putExtra("navigate_to", "myBookings");
                    startActivity(intent);
                    finish();
                    return true;
                } else if (id == R.id.profileFragment) {
                    startActivity(new Intent(this, activity_profile.class));
                    finish();
                    return true;
                }
                return false;
            });
        }
        
        fetchUserTestStats();
    }

    private void fetchUserTestStats() {
        android.content.SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
        String email = prefs.getString("user_email", "");

        if (!email.isEmpty()) {
            ApiService apiService = ApiClient.getClient().create(ApiService.class);
            apiService.getUserTestStats(email).enqueue(new Callback<TestStatsResponse>() {
                @Override
                public void onResponse(Call<TestStatsResponse> call, Response<TestStatsResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        android.widget.TextView tvCompleted = findViewById(R.id.tvStatCompleted);
                        android.widget.TextView tvAvgScore = findViewById(R.id.tvStatAvgScore);
                        android.widget.TextView tvThisWeek = findViewById(R.id.tvStatThisWeek);
                        
                        if (tvCompleted != null) tvCompleted.setText(String.valueOf(response.body().getCompleted()));
                        if (tvAvgScore != null) tvAvgScore.setText(String.valueOf(response.body().getAverageScore()) + "%"); 
                        if (tvThisWeek != null) tvThisWeek.setText(String.valueOf(response.body().getThisWeek()));
                    }
                }

                @Override
                public void onFailure(Call<TestStatsResponse> call, Throwable t) {
                    // Fail silently or log
                }
            });
        }
    }
}
