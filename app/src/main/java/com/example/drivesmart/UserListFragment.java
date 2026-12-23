package com.example.drivesmart;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public class UserListFragment extends Fragment {

    private androidx.recyclerview.widget.RecyclerView rvUsers;
    private UserListAdapter adapter;
    private java.util.List<User> userList = new java.util.ArrayList<>();

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_user_list, container, false);

        rvUsers = view.findViewById(R.id.rvUsers);
        rvUsers.setLayoutManager(new LinearLayoutManager(getContext()));

        adapter = new UserListAdapter(userList);
        rvUsers.setAdapter(adapter);

        fetchUsers();

        return view;
    }

    private void fetchUsers() {
        com.example.drivesmart.network.ApiService apiService = com.example.drivesmart.network.ApiClient.getClient().create(com.example.drivesmart.network.ApiService.class);
        apiService.getAdminUsers().enqueue(new retrofit2.Callback<com.example.drivesmart.model.AdminUsersResponse>() {
             @Override
             public void onResponse(retrofit2.Call<com.example.drivesmart.model.AdminUsersResponse> call, retrofit2.Response<com.example.drivesmart.model.AdminUsersResponse> response) {
                 if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                     java.util.List<com.example.drivesmart.model.AdminUser> apiUsers = response.body().getUsers();
                     userList.clear();
                     if (apiUsers != null) {
                        for (com.example.drivesmart.model.AdminUser u : apiUsers) {
                             userList.add(new User(u.getName(), u.getEmail(), u.getPhone()));
                        }
                     }
                     adapter.notifyDataSetChanged();
                 } else {
                     android.widget.Toast.makeText(getContext(), "Failed to load users", android.widget.Toast.LENGTH_SHORT).show();
                 }
             }

             @Override
             public void onFailure(retrofit2.Call<com.example.drivesmart.model.AdminUsersResponse> call, Throwable t) {
                 android.widget.Toast.makeText(getContext(), "Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
             }
        });
    }
}
