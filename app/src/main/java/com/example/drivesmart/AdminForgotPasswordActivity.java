package com.example.drivesmart;

import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class AdminForgotPasswordActivity extends AppCompatActivity {

    private EditText etEmail, etNewPassword;
    private TextView tvShowPassword;
    private Button btnResetPassword;
    private ImageView ivBack;
    private boolean isPasswordVisible = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_forgotpassword);

        etEmail = findViewById(R.id.etAdminEmail);
        etNewPassword = findViewById(R.id.etNewPassword);
        tvShowPassword = findViewById(R.id.tvShowPassword);
        btnResetPassword = findViewById(R.id.btnResetPassword);
        ivBack = findViewById(R.id.ivBack);

        if (ivBack != null) {
            ivBack.setOnClickListener(v -> finish());
        }

        if (tvShowPassword != null) {
            tvShowPassword.setOnClickListener(v -> togglePasswordVisibility());
        }

        if (btnResetPassword != null) {
            btnResetPassword.setOnClickListener(v -> handlePasswordReset());
        }
    }

    private void togglePasswordVisibility() {
        if (isPasswordVisible) {
            etNewPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
            tvShowPassword.setText("SHOW");
        } else {
            etNewPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
            tvShowPassword.setText("HIDE");
        }
        isPasswordVisible = !isPasswordVisible;
        etNewPassword.setSelection(etNewPassword.getText().length());
    }

    private void handlePasswordReset() {
        String email = etEmail.getText().toString().trim();
        String newPassword = etNewPassword.getText().toString().trim();

        if (email.isEmpty()) {
            etEmail.setError("Email is required");
            return;
        }

        if (newPassword.isEmpty()) {
            etNewPassword.setError("New password is required");
            return;
        }

        if (newPassword.length() < 6) {
            etNewPassword.setError("Password must be at least 6 characters");
            return;
        }

        com.example.drivesmart.network.ApiService apiService = com.example.drivesmart.network.ApiClient.getClient().create(com.example.drivesmart.network.ApiService.class);
        com.example.drivesmart.model.AdminResetPasswordRequest request = new com.example.drivesmart.model.AdminResetPasswordRequest(email, newPassword);

        apiService.adminResetPassword(request).enqueue(new retrofit2.Callback<com.example.drivesmart.model.ActionResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.drivesmart.model.ActionResponse> call, retrofit2.Response<com.example.drivesmart.model.ActionResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Toast.makeText(AdminForgotPasswordActivity.this, "Admin password reset successful", Toast.LENGTH_LONG).show();
                    finish();
                } else {
                    String msg = "Failed to reset password";
                    if (response.body() != null && response.body().getMessage() != null) {
                        msg = response.body().getMessage();
                    }
                    Toast.makeText(AdminForgotPasswordActivity.this, msg, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.drivesmart.model.ActionResponse> call, Throwable t) {
                Toast.makeText(AdminForgotPasswordActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
