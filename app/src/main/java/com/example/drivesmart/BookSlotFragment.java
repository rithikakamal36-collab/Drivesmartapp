package com.example.drivesmart;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.CalendarView;
import android.widget.GridLayout;
import android.widget.Spinner;
import android.widget.Toast;
import android.content.Context;
import android.content.SharedPreferences;

import com.example.drivesmart.model.BookSlotRequest;
import com.example.drivesmart.model.BookSlotResponse;
import com.example.drivesmart.network.ApiClient;
import com.example.drivesmart.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.navigation.Navigation;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.Locale;

public class BookSlotFragment extends Fragment {

    private CalendarView calendarView;
    private Spinner spInstructor, spVehicle;
    private Button btnConfirm;
    private ArrayList<Button> timeButtons = new ArrayList<>();

    private long selectedDateMillis;
    private String selectedTime = null;
    private String selectedInstructor = null;
    private String selectedVehicle = null;

    public BookSlotFragment() {
        // Required empty public constructor
    }

    public static BookSlotFragment newInstance() {
        return new BookSlotFragment();
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container,
                             Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_book_slot, container, false);

        calendarView = view.findViewById(R.id.calendarView);
        spInstructor = view.findViewById(R.id.spInstructor);
        spVehicle = view.findViewById(R.id.spVehicle);
        btnConfirm = view.findViewById(R.id.btnResetPassword);

        // collect all time slot buttons from GridLayout
        GridLayout gridSlots = view.findViewById(R.id.gridSlots);
        if (gridSlots != null) {
            for (int i = 0; i < gridSlots.getChildCount(); i++) {
                View child = gridSlots.getChildAt(i);
                if (child instanceof Button) {
                    timeButtons.add((Button) child);
                }
            }
        }

        setupCalendar();
        setupSpinners();
        setupTimeButtons();
        setupConfirmButton();

        return view;
    }

    private void setupCalendar() {
        if (calendarView == null) return;
        selectedDateMillis = calendarView.getDate();
        calendarView.setOnDateChangeListener(new CalendarView.OnDateChangeListener() {
            @Override
            public void onSelectedDayChange(@NonNull CalendarView view,
                                            int year, int month, int dayOfMonth) {
                // month is 0-based
                java.util.Calendar cal = java.util.Calendar.getInstance();
                cal.set(year, month, dayOfMonth, 0, 0, 0);
                selectedDateMillis = cal.getTimeInMillis();
            }
        });
    }

    private void setupSpinners() {
        if (spInstructor == null || spVehicle == null) return;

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
                new ArrayAdapter<>(requireContext(), android.R.layout.simple_spinner_dropdown_item, instructors);
        spInstructor.setAdapter(adapterInstructor);

        ArrayAdapter<String> adapterVehicle =
                new ArrayAdapter<>(requireContext(), android.R.layout.simple_spinner_dropdown_item, vehicles);
        spVehicle.setAdapter(adapterVehicle);

        spInstructor.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                selectedInstructor = (position == 0) ? null : instructors[position];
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
                    Toast.makeText(getContext(),
                            "Please choose an instructor", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (selectedVehicle == null) {
                    Toast.makeText(getContext(),
                            "Please choose a vehicle type", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (selectedTime == null) {
                    Toast.makeText(getContext(),
                            "Please select a time slot", Toast.LENGTH_SHORT).show();
                    return;
                }

                String dateString = new SimpleDateFormat("dd MMM yyyy", Locale.getDefault())
                        .format(new Date(selectedDateMillis));

                // Get User Details from SharedPreferences
                SharedPreferences prefs = requireActivity().getSharedPreferences("UserPrefs", Context.MODE_PRIVATE);
                String name = prefs.getString("user_name", "");
                String email = prefs.getString("user_email", "");

                if (name.isEmpty() || email.isEmpty()) {
                    Toast.makeText(getContext(), "User details not found. Please login again.", Toast.LENGTH_SHORT).show();
                    return;
                }

                String dateForApi = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                        .format(new Date(selectedDateMillis));

                ApiService apiService = ApiClient.getClient().create(ApiService.class);
                BookSlotRequest request = new BookSlotRequest(name, email, dateForApi, selectedTime, selectedInstructor, selectedVehicle);

                apiService.bookSlot(request).enqueue(new Callback<BookSlotResponse>() {
                    @Override
                    public void onResponse(Call<BookSlotResponse> call, Response<BookSlotResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            if (response.body().isSuccess()) {
                                Toast.makeText(getContext(), "Booking Confirmed!", Toast.LENGTH_LONG).show();
                                Navigation.findNavController(v).navigate(R.id.myBookingsFragment);
                            } else {
                                Toast.makeText(getContext(), response.body().getMessage(), Toast.LENGTH_SHORT).show();
                            }
                        } else {
                            Toast.makeText(getContext(), "Booking failed.", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<BookSlotResponse> call, Throwable t) {
                         Toast.makeText(getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
            }
        });
    }




}
