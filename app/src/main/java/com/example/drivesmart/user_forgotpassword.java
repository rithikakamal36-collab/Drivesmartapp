package com.example.drivesmart;

import androidx.appcompat.app.AppCompatActivity;
import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

public class user_forgotpassword extends AppCompatActivity {

    private EditText etEmail, etNewPassword;
    private TextView tvShowPassword, backbtn;
    private Button btnResetPassword;
    private boolean isPasswordVisible = false;
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_user_forgotpassword);

        etEmail = findViewById(R.id.etEmail);
        etNewPassword = findViewById(R.id.etNewPassword);
        tvShowPassword = findViewById(R.id.tvShowPassword);
        btnResetPassword = findViewById(R.id.btnResetPassword);
        backbtn = findViewById(R.id.backBtn);
        backbtn.setOnClickListener(v -> onBackPressed());

        tvShowPassword.setOnClickListener(v -> togglePassword());

        btnResetPassword.setOnClickListener(v -> resetPassword());
    }

    private void togglePassword() {
        if (!isPasswordVisible) {
            etNewPassword.setInputType(
                    InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
            tvShowPassword.setText("HIDE");
            isPasswordVisible = true;
        } else {
            etNewPassword.setInputType(
                    InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            tvShowPassword.setText("SHOW");
            isPasswordVisible = false;
        }
        etNewPassword.setSelection(etNewPassword.getText().length());
    }

    private void resetPassword() {
        String email = etEmail.getText().toString().trim();
        String newPassword = etNewPassword.getText().toString().trim();

        if (email.isEmpty()) {
            etEmail.setError("Email required");
            return;
        }

        if (newPassword.isEmpty()) {
            etNewPassword.setError("New password required");
            return;
        }

        if (newPassword.length() < 6) {
            etNewPassword.setError("Password must be at least 6 characters");
            return;
        }

        com.example.drivesmart.network.ApiService apiService = com.example.drivesmart.network.ApiClient.getClient().create(com.example.drivesmart.network.ApiService.class);
        com.example.drivesmart.model.UserResetPasswordRequest request = new com.example.drivesmart.model.UserResetPasswordRequest(email, newPassword);

        apiService.userResetPassword(request).enqueue(new retrofit2.Callback<com.example.drivesmart.model.ActionResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.drivesmart.model.ActionResponse> call, retrofit2.Response<com.example.drivesmart.model.ActionResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Toast.makeText(user_forgotpassword.this, "Password reset successful", Toast.LENGTH_LONG).show();
                    finish();
                } else {
                    String msg = "Failed to reset password";
                    if (response.body() != null && response.body().getMessage() != null) {
                        msg = response.body().getMessage();
                    }
                    Toast.makeText(user_forgotpassword.this, msg, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.drivesmart.model.ActionResponse> call, Throwable t) {
                Toast.makeText(user_forgotpassword.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
