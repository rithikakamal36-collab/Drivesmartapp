package com.example.drivesmart;

import android.os.Bundle;
import android.widget.Button;
import android.widget.RadioGroup;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class activity_roadtest extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_roadtest);

        RadioGroup q1 = findViewById(R.id.q1);
        RadioGroup q2 = findViewById(R.id.q2);
        Button btnSubmit = findViewById(R.id.btnSubmit);

        if (btnSubmit != null) {
            btnSubmit.setOnClickListener(v -> {
                int score = 0;

                // correct answers (index starts from 0)
                if (q1 != null && q1.getCheckedRadioButtonId() != -1) {
                    int selectedIndex = q1.indexOfChild(findViewById(q1.getCheckedRadioButtonId()));
                    if (selectedIndex == 0) { // Assuming index 0 is correct
                        score++;
                    }
                }

                if (q2 != null && q2.getCheckedRadioButtonId() != -1) {
                    int selectedIndex = q2.indexOfChild(findViewById(q2.getCheckedRadioButtonId()));
                    if (selectedIndex == 1) { // Assuming index 1 is correct
                        score++;
                    }
                }

                Toast.makeText(this,
                        "Your Score: " + score,
                        Toast.LENGTH_LONG).show();
            });
        }
    }
}
