package com.example.drivesmart;

import android.os.Bundle;

import androidx.appcompat.app.AppCompatActivity;
import androidx.navigation.NavController;
import androidx.navigation.fragment.NavHostFragment;
import androidx.navigation.ui.NavigationUI;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class User_homepage extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_user_homepage);

        NavHostFragment navHostFragment = (NavHostFragment) getSupportFragmentManager()
                .findFragmentById(R.id.nav_host_fragment);
        
        if (navHostFragment != null) {
            NavController navController = navHostFragment.getNavController();
            BottomNavigationView bottomNav = findViewById(R.id.bottomNav);
            
            // Connect NavController with BottomNavigationView
            NavigationUI.setupWithNavController(bottomNav, navController);

            // Handle navigation from intents
            if (getIntent() != null && getIntent().hasExtra("navigate_to")) {
                String destination = getIntent().getStringExtra("navigate_to");
                if ("myBookings".equals(destination)) {
                    navController.navigate(R.id.myBookingsFragment);
                } else if ("rules".equals(destination)) {
                    navController.navigate(R.id.rulesFragment);
                } else if ("profile".equals(destination)) {
                    navController.navigate(R.id.profileFragment);
                } else if ("bookSlot".equals(destination)) {
                    navController.navigate(R.id.bookSlotFragment);
                }
            }
        }
    }
}
