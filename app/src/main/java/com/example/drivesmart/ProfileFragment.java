package com.example.drivesmart;

import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.fragment.app.Fragment;

import android.content.Context;
import android.content.SharedPreferences;

import com.google.android.material.textfield.TextInputEditText;

import com.example.drivesmart.model.ActionResponse;
import com.example.drivesmart.model.Profile;
import com.example.drivesmart.model.ProfileResponse;
import com.example.drivesmart.model.UpdateProfileRequest;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileFragment extends Fragment {

    private TextView tvFullName, tvEmail, tvPhone, tvState;

    public ProfileFragment() {
        // Required empty public constructor
    }

    public static ProfileFragment newInstance() {
        return new ProfileFragment();
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container,
                             Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_profile, container, false);

        // Initialize TextViews
        tvFullName = view.findViewById(R.id.tvFullName);
        tvPhone = view.findViewById(R.id.tvPhone);
        tvState = view.findViewById(R.id.tvState);

        Button btnEditProfile = view.findViewById(R.id.btnEditProfile);
        //Button btnChangePassword = view.findViewById(R.id.btnChangePassword);
        Button btnLogout = view.findViewById(R.id.btnLogout);

        if (btnEditProfile != null) {
            btnEditProfile.setOnClickListener(v -> showEditProfileDialog());
        }

        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                SharedPreferences prefs = requireActivity().getSharedPreferences("UserPrefs", Context.MODE_PRIVATE);
                prefs.edit().clear().apply();

                Toast.makeText(getContext(), "Logged out", Toast.LENGTH_SHORT).show();
                Intent intent = new Intent(getContext(), userlogin.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(intent);
            });
        }

        loadProfileData();

        return view;
    }

    private void loadProfileData() {
        SharedPreferences prefs = requireActivity().getSharedPreferences("UserPrefs", Context.MODE_PRIVATE);
        String userId = prefs.getString("user_id", "");
        String email = prefs.getString("user_email", "");

        if (userId.isEmpty() && email.isEmpty()) {
            Toast.makeText(getContext(), "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        Call<ProfileResponse> call = apiService.getProfile(email, userId);

        call.enqueue(new Callback<ProfileResponse>() {
            @Override
            public void onResponse(Call<ProfileResponse> call, Response<ProfileResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    if (response.body().isSuccess()) {
                        Profile p = response.body().getProfile();
                        if (p != null) {
                            if (tvFullName != null) tvFullName.setText(p.getName());
                            if (tvPhone != null) tvPhone.setText(p.getPhone());
                            if (tvState != null) tvState.setText(p.getLocation());
                            
                            // Also update Header name if present
                             TextView tvHeaderName = getView().findViewById(R.id.tvName);
                             if (tvHeaderName != null) tvHeaderName.setText(p.getName());
                        }
                    } else {
                        Toast.makeText(getContext(), response.body().getMessage(), Toast.LENGTH_SHORT).show();
                    }
                }
            }

            @Override
            public void onFailure(Call<ProfileResponse> call, Throwable t) {
                Toast.makeText(getContext(), "Failed to load profile", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showEditProfileDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(getContext());
        View dialogView = getLayoutInflater().inflate(R.layout.dialog_edit_profile, null);
        builder.setView(dialogView);

        TextInputEditText etFullName = dialogView.findViewById(R.id.etEditFullName);
        TextInputEditText etPhone = dialogView.findViewById(R.id.etEditPhone);
        TextInputEditText etState = dialogView.findViewById(R.id.etEditState);
        Button btnSave = dialogView.findViewById(R.id.btnSaveEdit);
        Button btnCancel = dialogView.findViewById(R.id.btnCancelEdit);

        // Pre-fill with current data
        etFullName.setText(tvFullName.getText());
        etPhone.setText(tvPhone.getText());
        etState.setText(tvState.getText());

        AlertDialog dialog = builder.create();

        if (btnSave != null) {
            btnSave.setOnClickListener(v -> {
                String newName = etFullName.getText().toString().trim();
                String newPhone = etPhone.getText().toString().trim();
                String newState = etState.getText().toString().trim();

                SharedPreferences prefs = requireActivity().getSharedPreferences("UserPrefs", Context.MODE_PRIVATE);
                String userId = prefs.getString("user_id", "");
                String email = prefs.getString("user_email", "");

                UpdateProfileRequest request = new UpdateProfileRequest(userId, email, newName, newPhone, "", newState);
                
                ApiService apiService = ApiClient.getClient().create(ApiService.class);
                apiService.updateProfile(request).enqueue(new Callback<ActionResponse>() {
                    @Override
                    public void onResponse(Call<ActionResponse> call, Response<ActionResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            Toast.makeText(getContext(), response.body().getMessage(), Toast.LENGTH_SHORT).show();
                            if (response.body().isSuccess()) {
                                loadProfileData(); // Refresh UI
                                dialog.dismiss();
                            }
                        } else {
                            Toast.makeText(getContext(), "Update failed", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<ActionResponse> call, Throwable t) {
                         Toast.makeText(getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
            });
        }

        if (btnCancel != null) {
            btnCancel.setOnClickListener(v -> dialog.dismiss());
        }

        dialog.show();
    }
}
