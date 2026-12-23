package com.example.drivesmart;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.CalendarView;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import android.content.SharedPreferences;

import com.example.drivesmart.model.BookSlotRequest;
import com.example.drivesmart.model.BookSlotResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.Locale;

public class activity_book_slot extends AppCompatActivity {

    private CalendarView calendarView;
    private Spinner spInstructor, spVehicle;
    private Button btnConfirm;
    private ImageView ivBack;
    private GridLayout gridSlots;
    private ArrayList<Button> timeButtons = new ArrayList<>();

    private long selectedDateMillis;
    private String selectedTime = null;
    private String selectedInstructor = null;
    private String selectedVehicle = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_book_slot);

        calendarView = findViewById(R.id.calendarView);
        spInstructor = findViewById(R.id.spInstructor);
        spVehicle = findViewById(R.id.spVehicle);
        btnConfirm = findViewById(R.id.btnConfirmBooking);
        ivBack = findViewById(R.id.ivBack);
        gridSlots = findViewById(R.id.gridSlots);

        // collect all time slot buttons from the GridLayout
        if (gridSlots != null) {
            for (int i = 0; i < gridSlots.getChildCount(); i++) {
                View child = gridSlots.getChildAt(i);
                if (child instanceof Button) {
                    timeButtons.add((Button) child);
                }
            }
        }

        if (ivBack != null) {
            ivBack.setOnClickListener(v -> finish());
        }

        setupCalendar();
        setupSpinners();
        setupTimeButtons();
        setupConfirmButton();
        setupBottomNav();
        updateAvailableTimeSlots();
    }

    private void setupCalendar() {
        if (calendarView == null) return;
        // Prevent choosing past dates
        calendarView.setMinDate(System.currentTimeMillis() - 1000);
        selectedDateMillis = calendarView.getDate();
        
        calendarView.setOnDateChangeListener(new CalendarView.OnDateChangeListener() {
            @Override
            public void onSelectedDayChange(@NonNull CalendarView view,
                                            int year, int month, int dayOfMonth) {
                // month is 0-based
                java.util.Calendar cal = java.util.Calendar.getInstance();
                cal.set(year, month, dayOfMonth, 0, 0, 0);
                selectedDateMillis = cal.getTimeInMillis();
                
                // Update enabled slots for selected date
                updateAvailableTimeSlots();
            }
        });
    }

    private void updateAvailableTimeSlots() {
        if (timeButtons.isEmpty()) return;

        java.util.Calendar now = java.util.Calendar.getInstance();
        java.util.Calendar selected = java.util.Calendar.getInstance();
        selected.setTimeInMillis(selectedDateMillis);

        boolean isToday = (now.get(java.util.Calendar.YEAR) == selected.get(java.util.Calendar.YEAR) &&
                           now.get(java.util.Calendar.DAY_OF_YEAR) == selected.get(java.util.Calendar.DAY_OF_YEAR));

        int currentHour = now.get(java.util.Calendar.HOUR_OF_DAY);

        for (Button btn : timeButtons) {
            String timeText = btn.getText().toString(); // e.g. "9:00 AM" or "1:00 PM"
            int slotHour = getHourFromSlotString(timeText);
            
            if (isToday) {
                if (slotHour <= currentHour) {
                    btn.setEnabled(false);
                    btn.setAlpha(0.35f); // Visually dimmed
                    btn.setSelected(false);
                    if (selectedTime != null && selectedTime.equals(timeText)) {
                        selectedTime = null; // Clear selection
                    }
                } else {
                    btn.setEnabled(true);
                    btn.setAlpha(1.0f);
                }
            } else {
                btn.setEnabled(true);
                btn.setAlpha(1.0f);
            }
        }
    }

    private int getHourFromSlotString(String timeText) {
        if (timeText.contains("9:00 AM")) return 9;
        if (timeText.contains("10:00 AM")) return 10;
        if (timeText.contains("11:00 AM")) return 11;
        if (timeText.contains("1:00 PM")) return 13;
        if (timeText.contains("2:00 PM")) return 14;
        if (timeText.contains("3:00 PM")) return 15;
        if (timeText.contains("4:00 PM")) return 16;
        if (timeText.contains("5:00 PM")) return 17;
        return 0;
    }

    private void setupSpinners() {
        if (spInstructor == null || spVehicle == null) return;

        View cardProfile = findViewById(R.id.cardInstructorProfile);
        TextView tvInstName = findViewById(R.id.tvInstName);
        TextView tvInstExperience = findViewById(R.id.tvInstExperience);
        TextView tvInstRating = findViewById(R.id.tvInstRating);
        TextView tvInstLanguages = findViewById(R.id.tvInstLanguages);

        // Dummy data – replace with real lists
        String[] instructors = {
            "Choose your instructor", 
            "Amit Sharma (8 yrs exp)", 
            "Karthik Raja (6 yrs exp)", 
            "Senthil Kumar (10 yrs exp)", 
            "Anjali Devi (5 yrs exp)"
        };
        String[] vehicles = {"Choose vehicle", "Sedan", "SUV", "Hatchback"};

        ArrayAdapter<String> adapterInstructor =
                new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, instructors);
        spInstructor.setAdapter(adapterInstructor);

        ArrayAdapter<String> adapterVehicle =
                new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, vehicles);
        spVehicle.setAdapter(adapterVehicle);

        spInstructor.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                if (position == 0) {
                    selectedInstructor = null;
                    if (cardProfile != null) cardProfile.setVisibility(View.GONE);
                } else {
                    selectedInstructor = instructors[position];
                    if (cardProfile != null) cardProfile.setVisibility(View.VISIBLE);
                    
                    if (position == 1) {
                        if (tvInstName != null) tvInstName.setText("Amit Sharma");
                        if (tvInstExperience != null) tvInstExperience.setText("Experience: 8 Years");
                        if (tvInstRating != null) tvInstRating.setText("Rating: ⭐ 4.9 (124 reviews)");
                        if (tvInstLanguages != null) tvInstLanguages.setText("English, Hindi");
                    } else if (position == 2) {
                        if (tvInstName != null) tvInstName.setText("Karthik Raja");
                        if (tvInstExperience != null) tvInstExperience.setText("Experience: 6 Years");
                        if (tvInstRating != null) tvInstRating.setText("Rating: ⭐ 4.8 (98 reviews)");
                        if (tvInstLanguages != null) tvInstLanguages.setText("Tamil, English");
                    } else if (position == 3) {
                        if (tvInstName != null) tvInstName.setText("Senthil Kumar");
                        if (tvInstExperience != null) tvInstExperience.setText("Experience: 10 Years");
                        if (tvInstRating != null) tvInstRating.setText("Rating: ⭐ 4.9 (210 reviews)");
                        if (tvInstLanguages != null) tvInstLanguages.setText("Tamil, Eng, Mal");
                    } else if (position == 4) {
                        if (tvInstName != null) tvInstName.setText("Anjali Devi");
                        if (tvInstExperience != null) tvInstExperience.setText("Experience: 5 Years");
                        if (tvInstRating != null) tvInstRating.setText("Rating: ⭐ 4.7 (75 reviews)");
                        if (tvInstLanguages != null) tvInstLanguages.setText("Tamil, English");
                    }
                }
            }
            @Override public void onNothingSelected(AdapterView<?> parent) { }
        });

        spVehicle.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                selectedVehicle = (position == 0) ? null : vehicles[position];
            }
            @Override public void onNothingSelected(AdapterView<?> parent) { }
        });
    }

    private void setupTimeButtons() {
        View.OnClickListener timeClickListener = new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // reset all to unselected
                for (Button b : timeButtons) {
                    b.setSelected(false);
                }
                v.setSelected(true);
                Button btn = (Button) v;
                selectedTime = btn.getText().toString();
            }
        };

        for (Button b : timeButtons) {
            b.setOnClickListener(timeClickListener);
        }
    }

    private void setupConfirmButton() {
        if (btnConfirm == null) return;
        btnConfirm.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {

                if (selectedInstructor == null) {
                    Toast.makeText(activity_book_slot.this,
                            "Please choose an instructor", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (selectedVehicle == null) {
                    Toast.makeText(activity_book_slot.this,
                            "Please choose a vehicle type", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (selectedTime == null) {
                    Toast.makeText(activity_book_slot.this,
                            "Please select a time slot", Toast.LENGTH_SHORT).show();
                    return;
                }

                String dateString = new SimpleDateFormat("dd MMM yyyy", Locale.getDefault())
                        .format(new Date(selectedDateMillis));

                // Get User Details from SharedPreferences
                SharedPreferences prefs = getSharedPreferences("UserPrefs", MODE_PRIVATE);
                String name = prefs.getString("user_name", "");
                String email = prefs.getString("user_email", "");

                if (name.isEmpty() || email.isEmpty()) {
                    Toast.makeText(activity_book_slot.this, "User details not found. Please login again.", Toast.LENGTH_SHORT).show();
                    return;
                }

                // Format date for API (YYYY-MM-DD)
                String dateForApi = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                        .format(new Date(selectedDateMillis));

                // Call API
                ApiService apiService = ApiClient.getClient().create(ApiService.class);
                BookSlotRequest request = new BookSlotRequest(name, email, dateForApi, selectedTime, selectedInstructor, selectedVehicle);

                apiService.bookSlot(request).enqueue(new Callback<BookSlotResponse>() {
                    @Override
                    public void onResponse(Call<BookSlotResponse> call, Response<BookSlotResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            if (response.body().isSuccess()) {
                                Toast.makeText(activity_book_slot.this, "Booking Successful! ID: " + response.body().getBookingId(), Toast.LENGTH_LONG).show();
                                finish(); // Or navigate to bookings page
                            } else {
                                Toast.makeText(activity_book_slot.this, response.body().getMessage(), Toast.LENGTH_SHORT).show();
                            }
                        } else {
                            Toast.makeText(activity_book_slot.this, "Booking failed. Try again.", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<BookSlotResponse> call, Throwable t) {
                        Toast.makeText(activity_book_slot.this, "Values:"+t.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
            }
        });
    }

    private void setupBottomNav() {
        BottomNavigationView bottomNav = findViewById(R.id.bottomNav);
        if (bottomNav == null) return;

        // Set the current item as selected
        bottomNav.setSelectedItemId(R.id.bookSlotFragment);

        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.homeFragment) {
                Intent intent = new Intent(this, User_homepage.class);
                intent.putExtra("navigate_to", "home");
                startActivity(intent);
                finish();
                return true;
            } else if (id == R.id.bookSlotFragment) {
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
                startActivity(new Intent(this, activity_profile.class));
                return true;

            }
            return false;
        });
    }
}
