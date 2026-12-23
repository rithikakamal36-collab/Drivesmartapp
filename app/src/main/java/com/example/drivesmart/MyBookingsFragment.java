package com.example.drivesmart;

import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.fragment.app.Fragment;
import androidx.navigation.Navigation;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.drivesmart.model.ActionResponse;
import com.example.drivesmart.model.CancelBookingRequest;
import com.example.drivesmart.model.GetBookingsResponse;
import com.example.drivesmart.model.MyBooking;
import com.example.drivesmart.model.RescheduleBookingRequest;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MyBookingsFragment extends Fragment implements MyBookingAdapter.OnBookingActionListener {

    private TextView tabUpcoming, tabCancelled;
    private RecyclerView rvBookings;
    private MyBookingAdapter adapter;
    private String currentTab = "upcoming";
    private String userEmail;

    public MyBookingsFragment() {
        // Required empty public constructor
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container,
                             Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_my_bookings, container, false);

        // Initialize views
        tabUpcoming = view.findViewById(R.id.tabUpcoming);
        tabCancelled = view.findViewById(R.id.tabCancelled);
        rvBookings = view.findViewById(R.id.rvBookings);
        ImageView ivBack = view.findViewById(R.id.ivBack);

        // Set up RecyclerView with null check
        Context context = getContext();
        if (context != null && rvBookings != null) {
            rvBookings.setLayoutManager(new LinearLayoutManager(context));
            adapter = new MyBookingAdapter(new ArrayList<>(), this);
            rvBookings.setAdapter(adapter);
        }

        // Set up back button
        if (ivBack != null) {
            ivBack.setOnClickListener(v -> {
                try {
                    Navigation.findNavController(view).navigateUp();
                } catch (Exception e) {
                    // Fallback if navigation fails
                    if (getFragmentManager() != null) {
                        getFragmentManager().popBackStack();
                    }
                }
            });
        }

        // Get user email
        try {
            SharedPreferences prefs = requireActivity().getSharedPreferences("UserPrefs", Context.MODE_PRIVATE);
            userEmail = prefs.getString("user_email", "");

            if (userEmail.isEmpty()) {
                Toast.makeText(context, "Please login first", Toast.LENGTH_SHORT).show();
            } else {
                fetchBookings();
            }
        } catch (Exception e) {
            Toast.makeText(context, "Error loading user data", Toast.LENGTH_SHORT).show();
        }

        // Tab click handling
        if (tabUpcoming != null) {
            tabUpcoming.setOnClickListener(v -> switchTab("upcoming"));
        }
        if (tabCancelled != null) {
            tabCancelled.setOnClickListener(v -> switchTab("cancelled"));
        }

        // default selection
        switchTab("upcoming");

        return view;
    }

    private void switchTab(String tab) {
        currentTab = tab;
        
        // Reset styles
        if (tabUpcoming != null) {
            tabUpcoming.setBackgroundResource(R.drawable.bg_tab_unselected);
            tabUpcoming.setTextColor(0xFF808080);
        }
        if (tabCancelled != null) {
            tabCancelled.setBackgroundResource(R.drawable.bg_tab_unselected);
            tabCancelled.setTextColor(0xFF808080);
        }

        if (tab.equals("upcoming")) {
            if (tabUpcoming != null) {
                tabUpcoming.setBackgroundResource(R.drawable.bg_tab_selected);
                tabUpcoming.setTextColor(0xFFFFFFFF);
            }
        } else if (tab.equals("cancelled")) {
            if (tabCancelled != null) {
                tabCancelled.setBackgroundResource(R.drawable.bg_tab_selected);
                tabCancelled.setTextColor(0xFFFFFFFF);
            }
        }

        fetchBookings();
    }

    private void fetchBookings() {
        try {
            if (userEmail.isEmpty()) {
                Toast.makeText(getContext(), "User email not found", Toast.LENGTH_SHORT).show();
                return;
            }
            
            ApiService apiService = ApiClient.getClient().create(ApiService.class);
            Call<GetBookingsResponse> call = apiService.getUserBookings(userEmail, currentTab);

            call.enqueue(new Callback<GetBookingsResponse>() {
                @Override
                public void onResponse(Call<GetBookingsResponse> call, Response<GetBookingsResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        if (response.body().isSuccess()) {
                            if (adapter != null) {
                                adapter.updateList(response.body().getBookings());
                            }
                        } else {
                            Toast.makeText(getContext(), "Failed to load bookings", Toast.LENGTH_SHORT).show();
                        }
                    }
                }

                @Override
                public void onFailure(Call<GetBookingsResponse> call, Throwable t) {
                    Toast.makeText(getContext(), "Network Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        } catch (Exception e) {
            Toast.makeText(getContext(), "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public void onCancel(MyBooking booking) {
        Context context = getContext();
        if (context != null) {
            new AlertDialog.Builder(context)
                    .setTitle("Cancel Booking")
                    .setMessage("Are you sure you want to cancel this booking?")
                    .setPositiveButton("Yes", (dialog, which) -> performCancel(booking))
                    .setNegativeButton("No", null)
                    .show();
        }
    }

    private void performCancel(MyBooking booking) {
        try {
            ApiService apiService = ApiClient.getClient().create(ApiService.class);
            CancelBookingRequest request = new CancelBookingRequest(Integer.parseInt(booking.getId()), userEmail);
        
            apiService.cancelBooking(request).enqueue(new Callback<ActionResponse>() {
                @Override
                public void onResponse(Call<ActionResponse> call, Response<ActionResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        Toast.makeText(getContext(), response.body().getMessage(), Toast.LENGTH_SHORT).show();
                        if (response.body().isSuccess()) {
                            fetchBookings(); // Refresh list
                        }
                    }
                }
                @Override
                public void onFailure(Call<ActionResponse> call, Throwable t) {
                    Toast.makeText(getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        } catch (Exception e) {
            Toast.makeText(getContext(), "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public void onReschedule(MyBooking booking) {
        showRescheduleDialog(booking);
    }

    private void showRescheduleDialog(MyBooking booking) {
        try {
            Context context = requireContext();
            if (context == null) return;
            
            final Calendar c = Calendar.getInstance();
            int year = c.get(Calendar.YEAR);
            int month = c.get(Calendar.MONTH);
            int day = c.get(Calendar.DAY_OF_MONTH);

            DatePickerDialog datePickerDialog = new DatePickerDialog(context,
                (view, year1, monthOfYear, dayOfMonth) -> {
                    String newDate = String.format("%d-%02d-%02d", year1, monthOfYear + 1, dayOfMonth);
                    
                    // After date, pick time
                    TimePickerDialog timePickerDialog = new TimePickerDialog(context,
                        (view1, hourOfDay, minute) -> {
                            // Constraint check: morning 9 to 5 pm only slots can be booked
                            if (hourOfDay < 9 || hourOfDay > 17 || (hourOfDay == 17 && minute > 0)) {
                                Toast.makeText(context, "Slots can only be booked between 9:00 AM and 5:00 PM.", Toast.LENGTH_LONG).show();
                                return;
                            }

                            // Constraint check: only future timing
                            Calendar now = Calendar.getInstance();
                            Calendar selectedCal = Calendar.getInstance();
                            selectedCal.set(year1, monthOfYear, dayOfMonth, hourOfDay, minute, 0);
                            if (selectedCal.before(now)) {
                                Toast.makeText(context, "Please select a future time slot.", Toast.LENGTH_SHORT).show();
                                return;
                            }

                            // Format as 12-hour AM/PM format (e.g. "9:00 AM" or "1:00 PM")
                            String amPm = (hourOfDay >= 12) ? "PM" : "AM";
                            int displayHour = hourOfDay;
                            if (hourOfDay > 12) {
                                displayHour = hourOfDay - 12;
                            } else if (hourOfDay == 0) {
                                displayHour = 12;
                            }
                            String newTime = String.format("%d:%02d %s", displayHour, minute, amPm);

                            performReschedule(booking, newDate, newTime);
                        }, 10, 0, false);
                    timePickerDialog.setTitle("Select New Time");
                    timePickerDialog.show();

                }, year, month, day);
            datePickerDialog.setTitle("Select New Date");
            // Prevent choosing past dates
            datePickerDialog.getDatePicker().setMinDate(System.currentTimeMillis() - 1000);
            datePickerDialog.show();
        } catch (Exception e) {
            Toast.makeText(getContext(), "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void performReschedule(MyBooking booking, String nDate, String nTime) {
        try {
            ApiService apiService = ApiClient.getClient().create(ApiService.class);
            // Reuse instructor for now as UI doesn't allow picking it in dialog easily without custom layout
            RescheduleBookingRequest request = new RescheduleBookingRequest(
                    Integer.parseInt(booking.getId()), 
                    userEmail, 
                    nDate, 
                    nTime, 
                    booking.getInstructor());

            apiService.rescheduleBooking(request).enqueue(new Callback<ActionResponse>() {
                @Override
                public void onResponse(Call<ActionResponse> call, Response<ActionResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        Toast.makeText(getContext(), response.body().getMessage(), Toast.LENGTH_SHORT).show();
                        if (response.body().isSuccess()) {
                            fetchBookings();
                        }
                    }
                }

                @Override
                public void onFailure(Call<ActionResponse> call, Throwable t) {
                    Toast.makeText(getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        } catch (Exception e) {
            Toast.makeText(getContext(), "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }
}
