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

public class BookedSlotsFragment extends Fragment {

    private androidx.recyclerview.widget.RecyclerView rvBookedSlots;
    private BookedSlotAdapter adapter;
    private java.util.List<BookedSlot> bookedSlotList = new java.util.ArrayList<>();

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_booked_slots, container, false);

        rvBookedSlots = view.findViewById(R.id.rvBookedSlots);
        rvBookedSlots.setLayoutManager(new LinearLayoutManager(getContext()));

        adapter = new BookedSlotAdapter(bookedSlotList);
        rvBookedSlots.setAdapter(adapter);

        fetchBookings();

        return view;
    }

    private void fetchBookings() {
        com.example.drivesmart.network.ApiService apiService = com.example.drivesmart.network.ApiClient.getClient().create(com.example.drivesmart.network.ApiService.class);
        apiService.getAdminBookings().enqueue(new retrofit2.Callback<com.example.drivesmart.model.AdminBookingsResponse>() {
             @Override
             public void onResponse(retrofit2.Call<com.example.drivesmart.model.AdminBookingsResponse> call, retrofit2.Response<com.example.drivesmart.model.AdminBookingsResponse> response) {
                 if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                     java.util.List<com.example.drivesmart.model.AdminBooking> apiBookings = response.body().getBookings();
                     bookedSlotList.clear();
                     if (apiBookings != null) {
                        for (com.example.drivesmart.model.AdminBooking b : apiBookings) {
                             String statusWithTime = b.getStatus() + "\n" + b.getBookingDate() + " " + b.getBookingTime();
                             bookedSlotList.add(new BookedSlot(b.getUserName(), "", b.getPhone(), statusWithTime));
                        }
                     }
                     adapter.notifyDataSetChanged();
                 } else {
                     android.widget.Toast.makeText(getContext(), "Failed to load bookings", android.widget.Toast.LENGTH_SHORT).show();
                 }
             }

             @Override
             public void onFailure(retrofit2.Call<com.example.drivesmart.model.AdminBookingsResponse> call, Throwable t) {
                 android.widget.Toast.makeText(getContext(), "Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
             }
        });
    }
}
