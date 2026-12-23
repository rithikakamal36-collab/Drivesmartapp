package com.example.drivesmart;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;

import androidx.fragment.app.Fragment;

public class RulesFragment extends Fragment {

    public RulesFragment() {
        // Required empty public constructor
    }

    public static RulesFragment newInstance() {
        return new RulesFragment();
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container,
                             Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_rules, container, false);

        Button btnTrafficSignsTest = view.findViewById(R.id.btnTrafficSignsTest);
        Button btnRoadRulesTest = view.findViewById(R.id.btnRoadRulesTest);

        if (btnTrafficSignsTest != null) {
            btnTrafficSignsTest.setOnClickListener(v -> {
                Intent intent = new Intent(getActivity(), activity_question.class);
                startActivity(intent);
            });
        }

        if (btnRoadRulesTest != null) {
            btnRoadRulesTest.setOnClickListener(v -> {
                Intent intent = new Intent(getActivity(), activity_question.class);
                startActivity(intent);
            });
        }

        return view;
    }
}
