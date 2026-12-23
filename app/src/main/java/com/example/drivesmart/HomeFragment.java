package com.example.drivesmart;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.cardview.widget.CardView;
import androidx.fragment.app.Fragment;
import androidx.navigation.Navigation;

import com.example.drivesmart.model.GetBookingsResponse;
import com.example.drivesmart.model.MyBooking;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HomeFragment extends Fragment {

    public HomeFragment() {
        // Required empty public constructor
    }

    public static HomeFragment newInstance() {
        return new HomeFragment();
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container,
                             Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_home, container, false);
        
        // Load SharedPreferences greeting & email
        SharedPreferences prefs = requireContext().getSharedPreferences("UserPrefs", Context.MODE_PRIVATE);
        String name = prefs.getString("user_name", "");
        String email = prefs.getString("user_email", "");

        TextView tvHi = view.findViewById(R.id.tvHi);
        if (tvHi != null && !name.isEmpty()) {
            tvHi.setText("Hi, " + name);
        }

        // Set up dynamic upcoming card
        CardView cardUpcoming = view.findViewById(R.id.cardUpcoming);
        TextView tvUpcomingTitle = view.findViewById(R.id.tvUpcomingTitle);
        TextView tvStatus = view.findViewById(R.id.tvStatus);
        TextView tvDate = view.findViewById(R.id.tvDate);
        TextView tvTime = view.findViewById(R.id.tvTime);
        TextView tvInstructor = view.findViewById(R.id.tvInstructor);
        TextView tvCar = view.findViewById(R.id.tvCar);
        View rowTime = view.findViewById(R.id.rowTime);
        View rowInstructor = view.findViewById(R.id.rowInstructor);
        View rowCar = view.findViewById(R.id.rowCar);

        if (email.isEmpty()) {
            setEmptyState(cardUpcoming, tvUpcomingTitle, tvStatus, tvDate, rowTime, rowInstructor, rowCar);
        } else {
            ApiService apiService = ApiClient.getClient().create(ApiService.class);
            apiService.getUserBookings(email, "upcoming").enqueue(new Callback<GetBookingsResponse>() {
                @Override
                public void onResponse(Call<GetBookingsResponse> call, Response<GetBookingsResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess() && 
                        response.body().getBookings() != null && !response.body().getBookings().isEmpty()) {
                        
                        MyBooking booking = response.body().getBookings().get(0);
                        
                        if (tvUpcomingTitle != null) tvUpcomingTitle.setText("Upcoming Session");
                        if (tvStatus != null) {
                            tvStatus.setText(booking.getStatus() != null ? booking.getStatus() : "Confirmed");
                            tvStatus.setBackgroundResource(R.drawable.bg_status_confirmed);
                            tvStatus.setTextColor(0xFF4CAF50); // Premium green
                        }
                        if (tvDate != null) tvDate.setText(booking.getBookingDate());
                        if (tvTime != null) tvTime.setText(booking.getBookingTime());
                        if (tvInstructor != null) tvInstructor.setText(booking.getInstructor());
                        if (tvCar != null) tvCar.setText(booking.getVehicle());

                        if (rowTime != null) rowTime.setVisibility(View.VISIBLE);
                        if (rowInstructor != null) rowInstructor.setVisibility(View.VISIBLE);
                        if (rowCar != null) rowCar.setVisibility(View.VISIBLE);

                        if (cardUpcoming != null) {
                            cardUpcoming.setOnClickListener(v ->
                                    Navigation.findNavController(v).navigate(R.id.myBookingsFragment));
                        }
                    } else {
                        setEmptyState(cardUpcoming, tvUpcomingTitle, tvStatus, tvDate, rowTime, rowInstructor, rowCar);
                    }
                }

                @Override
                public void onFailure(Call<GetBookingsResponse> call, Throwable t) {
                    setEmptyState(cardUpcoming, tvUpcomingTitle, tvStatus, tvDate, rowTime, rowInstructor, rowCar);
                }
            });
        }

        // Set up card click listeners
        view.findViewById(R.id.cardBookSlot).setOnClickListener(v ->
                Navigation.findNavController(v).navigate(R.id.bookSlotFragment));
        
        view.findViewById(R.id.cardTest).setOnClickListener(v ->
                Navigation.findNavController(v).navigate(R.id.rulesFragment));
        
        view.findViewById(R.id.cardMyBookings).setOnClickListener(v ->
                Navigation.findNavController(v).navigate(R.id.myBookingsFragment));
        
        view.findViewById(R.id.cardProfile).setOnClickListener(v ->
                Navigation.findNavController(v).navigate(R.id.profileFragment));
        
        return view;
    }

    private void setEmptyState(View cardUpcoming, TextView tvUpcomingTitle, TextView tvStatus, TextView tvDate, 
                               View rowTime, View rowInstructor, View rowCar) {
        if (tvUpcomingTitle != null) tvUpcomingTitle.setText("No Upcoming Sessions");
        if (tvStatus != null) {
            tvStatus.setText("Inactive");
            tvStatus.setBackgroundResource(R.drawable.bg_status_inactive);
            tvStatus.setTextColor(0xFF888888);
        }
        if (tvDate != null) tvDate.setText("Tap here to book your slot!");
        
        if (rowTime != null) rowTime.setVisibility(View.GONE);
        if (rowInstructor != null) rowInstructor.setVisibility(View.GONE);
        if (rowCar != null) rowCar.setVisibility(View.GONE);

        if (cardUpcoming != null) {
            cardUpcoming.setOnClickListener(v ->
                    Navigation.findNavController(v).navigate(R.id.bookSlotFragment));
        }
    }
}
