package com.example.drivesmart;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

public class RoleSelectionActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_role_selection);

        CardView cardAdmin = findViewById(R.id.cardAdmin);
        CardView cardUser = findViewById(R.id.cardUser);

        if (cardAdmin != null) {
            cardAdmin.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    Intent intent = new Intent(RoleSelectionActivity.this, AdminLoginActivity.class);
                    startActivity(intent);
                }
            });
        }

        if (cardUser != null) {
            cardUser.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    Intent intent = new Intent(RoleSelectionActivity.this, userlogin.class);
                    startActivity(intent);
                }
            });
        }
    }
}
