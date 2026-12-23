package com.example.drivesmart;

import androidx.appcompat.app.AppCompatActivity;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import android.content.SharedPreferences;
import org.json.JSONObject;

import com.example.drivesmart.model.LoginRequest;
import com.example.drivesmart.model.LoginResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class userlogin extends AppCompatActivity {

    private EditText etEmail, etPassword;
    private Button btnLogin;
    private TextView tvForgotPassword, tvSignUp, tvShowPassword;

    private boolean isPasswordVisible = false;

    @SuppressLint("MissingInflatedId")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // IMPORTANT: layout name must match your XML file name
        setContentView(R.layout.activity_userlogin);

        // Bind views
        etEmail = findViewById(R.id.etEmail);
        etPassword = findViewById(R.id.etPassword);
        btnLogin = findViewById(R.id.btnlogin);
        tvForgotPassword = findViewById(R.id.tvForgotPassword);
        tvSignUp = findViewById(R.id.tvSignUp);
        tvShowPassword = findViewById(R.id.tvShowPassword);

        // SHOW / HIDE password
        tvShowPassword.setOnClickListener(v -> togglePasswordVisibility());

        // Login button
        btnLogin.setOnClickListener(v -> handleLogin());

        // Forgot password click
        tvForgotPassword.setOnClickListener(v -> {
            // TODO: change ForgotPasswordActivity to your actual activity class
            Intent intent = new Intent(userlogin.this, user_forgotpassword.class);
            startActivity(intent);
        });

        // Sign up click
        tvSignUp.setOnClickListener(v -> {
            // TODO: change UserSignUpActivity to your actual activity class
            Intent intent = new Intent(userlogin.this, user_signup.class);
            startActivity(intent);
        });
    }

    private void togglePasswordVisibility() {
        if (!isPasswordVisible) {
            etPassword.setInputType(
                    InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
            tvShowPassword.setText("HIDE");
            isPasswordVisible = true;
        } else {
            etPassword.setInputType(
                    InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            tvShowPassword.setText("SHOW");
            isPasswordVisible = false;
        }
        // keep cursor at end
        etPassword.setSelection(etPassword.getText().length());
    }

    private void handleLogin() {
        String email = etEmail.getText().toString().trim();
        String password = etPassword.getText().toString();

        if (email.isEmpty()) {
            etEmail.setError("Email required");
            etEmail.requestFocus();
            return;
        }

        if (password.isEmpty()) {
            etPassword.setError("Password required");
            etPassword.requestFocus();
            return;
        }

        // Create API Service
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        LoginRequest loginRequest = new LoginRequest(email, password);

        btnLogin.setEnabled(false);
        Call<LoginResponse> call = apiService.login(loginRequest);
        call.enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                btnLogin.setEnabled(true);
                if (response.isSuccessful() && response.body() != null) {
                    LoginResponse loginResponse = response.body();
                    if (loginResponse.isSuccess()) {
                        if (loginResponse.getUser() == null
                                || loginResponse.getUser().getId() == null) {
                            Toast.makeText(userlogin.this,
                                    "Login response is missing user details. Please try again.",
                                    Toast.LENGTH_LONG).show();
                            return;
                        }
                        Toast.makeText(userlogin.this, "Login successful: " + loginResponse.getMessage(), Toast.LENGTH_SHORT).show();

                        // Save User ID to SharedPreferences
                        SharedPreferences sharedPreferences = getSharedPreferences("UserPrefs", MODE_PRIVATE);
                        SharedPreferences.Editor editor = sharedPreferences.edit();
                        editor.putString("user_id", loginResponse.getUser().getId());
                        editor.putString("user_name", loginResponse.getUser().getName());
                        editor.putString("user_email", loginResponse.getUser().getEmail());
                        editor.apply();

                        // Navigate to Subscription Activity
                        Intent intent = new Intent(userlogin.this, SubscriptionActivity.class);
                        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                        startActivity(intent);
                        finish();
                    } else {
                        String message = loginResponse.getMessage();
                        Toast.makeText(userlogin.this,
                                message == null ? "Login failed. Check your email and password." : message,
                                Toast.LENGTH_LONG).show();
                    }
                } else {
                    String message = "Login service returned HTTP " + response.code();
                    try {
                        if (response.errorBody() != null) {
                            String errorBody = response.errorBody().string();
                            if (!errorBody.isEmpty()) {
                                String serverMessage = new JSONObject(errorBody).optString("message");
                                if (!serverMessage.isEmpty()) {
                                    message = serverMessage;
                                }
                            }
                        }
                    } catch (Exception ignored) {
                        // Keep the HTTP status message when the server did not return JSON.
                    }
                    Toast.makeText(userlogin.this, message, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                btnLogin.setEnabled(true);
                android.util.Log.e("LoginError", "Network error encountered", t);
                Toast.makeText(userlogin.this, "Network error: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }
}
