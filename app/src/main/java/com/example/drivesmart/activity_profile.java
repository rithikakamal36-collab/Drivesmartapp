package com.example.drivesmart;

import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.drivesmart.model.ActionResponse;
import com.example.drivesmart.model.Profile;
import com.example.drivesmart.model.ProfileResponse;
import com.example.drivesmart.model.UpdateProfileRequest;
import com.example.drivesmart.model.GetBookingsResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.textfield.TextInputEditText;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class activity_profile extends AppCompatActivity {

    private TextView tvFullName, tvPhone, tvState, tvNameHeader, tvAvatar, tvRole, tvTestsValue, tvHoursValue, tvProgressValue;
    private String userId, userEmail;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        // Get User Session
        SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
        userId = prefs.getString("user_id", "");
        userEmail = prefs.getString("user_email", "");

        if (userId.isEmpty() && userEmail.isEmpty()) {
            Toast.makeText(this, "Session expired. Please login.", Toast.LENGTH_SHORT).show();
            startActivity(new Intent(this, userlogin.class));
            finish();
            return;
        }

        // Initialize TextViews
        tvFullName = findViewById(R.id.tvFullName);
        tvPhone = findViewById(R.id.tvPhone);
        tvState = findViewById(R.id.tvState);
        tvNameHeader = findViewById(R.id.tvName);
        tvAvatar = findViewById(R.id.tvAvatar);
        tvRole = findViewById(R.id.tvRole);
        tvTestsValue = findViewById(R.id.tvTestsValue);
        tvHoursValue = findViewById(R.id.tvHoursValue);
        tvProgressValue = findViewById(R.id.tvProgressValue);

        ImageView ivBack = findViewById(R.id.ivBack);
        Button btnEditProfile = findViewById(R.id.btnEditProfile);
        //Button btnChangePassword = findViewById(R.id.btnChangePassword);
        Button btnLogout = findViewById(R.id.btnLogout);

        if (ivBack != null) {
            ivBack.setOnClickListener(v -> finish());
        }

        if (btnEditProfile != null) {
            btnEditProfile.setOnClickListener(v -> showEditProfileDialog());
        }

        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                SharedPreferences.Editor editor = prefs.edit();
                editor.clear();
                editor.apply();

                Toast.makeText(this, "Logged out", Toast.LENGTH_SHORT).show();
                Intent intent = new Intent(activity_profile.this, userlogin.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(intent);
            });
        }

        setupBottomNav();
        fetchProfileData();
    }

    private void fetchProfileData() {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        Call<ProfileResponse> call = apiService.getProfile(userEmail, userId);

        call.enqueue(new Callback<ProfileResponse>() {
            @Override
            public void onResponse(Call<ProfileResponse> call, Response<ProfileResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    if (response.body().isSuccess()) {
                        Profile profile = response.body().getProfile();
                        if (profile != null) {
                            if (tvFullName != null) tvFullName.setText(profile.getName());
                            if (tvPhone != null) tvPhone.setText(profile.getPhone());
                            if (tvState != null) tvState.setText(profile.getLocation());
                            if (tvNameHeader != null) tvNameHeader.setText(profile.getName());

                            // Dynamic initials and role badge
                            if (tvAvatar != null) {
                                tvAvatar.setText(getInitials(profile.getName()));
                            }
                            if (tvRole != null) {
                                tvRole.setText("Learner Driver");
                            }

                            // Fetch dynamic progress stats
                            fetchProgressStats();
                        }
                    } else {
                        Toast.makeText(activity_profile.this, "Failed to load profile: " + response.body().getMessage(), Toast.LENGTH_SHORT).show();
                    }
                }
            }

            @Override
            public void onFailure(Call<ProfileResponse> call, Throwable t) {
                Toast.makeText(activity_profile.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void fetchProgressStats() {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);

        // Fetch test stats (completed count and average score)
        apiService.getUserTestStats(userEmail).enqueue(new Callback<com.example.drivesmart.model.TestStatsResponse>() {
            @Override
            public void onResponse(Call<com.example.drivesmart.model.TestStatsResponse> call, Response<com.example.drivesmart.model.TestStatsResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    int completed = response.body().getCompleted();
                    double avgScore = response.body().getAverageScore();

                    if (tvTestsValue != null) {
                        tvTestsValue.setText(String.valueOf(completed));
                    }
                    if (tvProgressValue != null) {
                        tvProgressValue.setText(String.format("%.1f%%", avgScore));
                    }
                }
            }

            @Override
            public void onFailure(Call<com.example.drivesmart.model.TestStatsResponse> call, Throwable t) {
                // Fail silently
            }
        });

        // Fetch bookings count (practice slots)
        apiService.getUserBookings(userEmail, "upcoming").enqueue(new Callback<GetBookingsResponse>() {
            @Override
            public void onResponse(Call<GetBookingsResponse> call, Response<GetBookingsResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    int upcomingCount = response.body().getCount();
                    if (tvHoursValue != null) {
                        tvHoursValue.setText(String.valueOf(upcomingCount));
                    }
                }
            }

            @Override
            public void onFailure(Call<GetBookingsResponse> call, Throwable t) {
                // Fail silently
            }
        });
    }

    private String getInitials(String name) {
        if (name == null || name.trim().isEmpty()) return "DS";
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0].substring(0, Math.min(2, parts[0].length())).toUpperCase();
        }
        return (parts[0].substring(0, 1) + parts[1].substring(0, 1)).toUpperCase();
    }

    private void showEditProfileDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        View dialogView = getLayoutInflater().inflate(R.layout.dialog_edit_profile, null);
        builder.setView(dialogView);

        TextInputEditText etFullName = dialogView.findViewById(R.id.etEditFullName);
        TextInputEditText etPhone = dialogView.findViewById(R.id.etEditPhone);
        TextInputEditText etState = dialogView.findViewById(R.id.etEditState);
        Button btnSave = dialogView.findViewById(R.id.btnSaveEdit);
        Button btnCancel = dialogView.findViewById(R.id.btnCancelEdit);

        // Pre-fill with current data
        if (tvFullName != null) etFullName.setText(tvFullName.getText());
        if (tvPhone != null) etPhone.setText(tvPhone.getText());
        if (tvState != null) etState.setText(tvState.getText());

        AlertDialog dialog = builder.create();

        if (btnSave != null) {
            btnSave.setOnClickListener(v -> {
                String newName = etFullName.getText().toString().trim();
                String newPhone = etPhone.getText().toString().trim();
                String newState = etState.getText().toString().trim();

                updateProfile(newName, newPhone, "", newState, dialog);
            });
        }

        if (btnCancel != null) {
            btnCancel.setOnClickListener(v -> dialog.dismiss());
        }

        dialog.show();
    }

    private void updateProfile(String name, String phone, String license, String location, AlertDialog dialog) {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        UpdateProfileRequest request = new UpdateProfileRequest(userId, userEmail, name, phone, license, location);
        
        // Optimistic update
        if (tvFullName != null) tvFullName.setText(name);
        if (tvPhone != null) tvPhone.setText(phone);
        if (tvState != null) tvState.setText(location);
        if (tvNameHeader != null) tvNameHeader.setText(name);
        if (tvAvatar != null) tvAvatar.setText(getInitials(name));
        if (tvRole != null) {
            tvRole.setText("Learner Driver");
        }

        apiService.updateProfile(request).enqueue(new Callback<ActionResponse>() {
            @Override
            public void onResponse(Call<ActionResponse> call, Response<ActionResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Toast.makeText(activity_profile.this, "Profile Updated Successfully", Toast.LENGTH_SHORT).show();
                    dialog.dismiss();
                    // Update SharedPreferences name if changed
                    SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
                    prefs.edit().putString("user_name", name).apply();
                } else {
                    Toast.makeText(activity_profile.this, "Update failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ActionResponse> call, Throwable t) {
                Toast.makeText(activity_profile.this, "Error saving profile: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void setupBottomNav() {
        BottomNavigationView bottomNav = findViewById(R.id.bottomNav);
        if (bottomNav == null) return;

        bottomNav.setSelectedItemId(R.id.profileFragment);

        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.homeFragment) {
                startActivity(new Intent(this, User_homepage.class));
                return true;
            } else if (id == R.id.bookSlotFragment) {
                startActivity(new Intent(this, activity_book_slot.class));
                return true;
            } else if (id == R.id.rulesFragment) {
                startActivity(new Intent(this, activity_practice_test.class));
                return true;
            } else if (id == R.id.myBookingsFragment) {
                Intent intent = new Intent(this, User_homepage.class);
                intent.putExtra("navigate_to", "myBookings");
                startActivity(intent);
                finish();
                return true;
            } else if (id == R.id.profileFragment) {
                return true;
            }
            return false;
        });
    }
}
