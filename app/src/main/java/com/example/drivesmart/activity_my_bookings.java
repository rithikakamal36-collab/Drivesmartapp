package com.example.drivesmart;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import androidx.cardview.widget.CardView;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class activity_my_bookings extends AppCompatActivity {

    private TextView tabUpcoming, tabCancelled;
    private View ivBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.fragment_my_bookings);

        tabUpcoming = findViewById(R.id.tabUpcoming);
        tabCancelled = findViewById(R.id.tabCancelled);
        ivBack = findViewById(R.id.ivBack);

        // Tab click handling
        if (tabUpcoming != null) tabUpcoming.setOnClickListener(v -> setSelectedTab(0));
        if (tabCancelled != null) tabCancelled.setOnClickListener(v -> setSelectedTab(1));
        
        if (ivBack != null) {
            ivBack.setOnClickListener(v -> finish());
        }

        setupBottomNav();
        
        // default selection
        setSelectedTab(0);
    }

    private void setSelectedTab(int index) {
        if (tabUpcoming == null || tabCancelled == null) return;
        
        // reset all
        tabUpcoming.setBackgroundResource(R.drawable.bg_tab_unselected);
        tabCancelled.setBackgroundResource(R.drawable.bg_tab_unselected);

        tabUpcoming.setTextColor(getColor(R.color.gray_text));
        tabCancelled.setTextColor(getColor(R.color.gray_text));

        // select one
        if (index == 0) {
            tabUpcoming.setBackgroundResource(R.drawable.bg_tab_selected);
            tabUpcoming.setTextColor(getColor(android.R.color.white));
            // Fragment handles list update
        } else {
            tabCancelled.setBackgroundResource(R.drawable.bg_tab_selected);
            tabCancelled.setTextColor(getColor(android.R.color.white));
        }
    }

    private void setupBottomNav() {
        BottomNavigationView bottomNav = findViewById(R.id.bottomNav);
        if (bottomNav == null) return;

        bottomNav.setSelectedItemId(R.id.myBookingsFragment);

        bottomNav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.homeFragment) {
                startActivity(new Intent(this, User_homepage.class));
                return true;
            } else if (id == R.id.bookSlotFragment) {
                startActivity(new Intent(this, activity_book_slot.class));
                return true;
            } else if (id == R.id.rulesFragment) {
                startActivity(new Intent(this, activity_practice_test.class));
                return true;
            } else if (id == R.id.myBookingsFragment) {
                return true;
            } else if (id == R.id.profileFragment) {
                startActivity(new Intent(this, activity_profile.class));
                return true;
            }
            return false;
        });
    }
}
