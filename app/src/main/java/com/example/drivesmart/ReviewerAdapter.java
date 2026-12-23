package com.example.drivesmart;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.drivesmart.model.QuestionModel;

import java.util.List;

public class ReviewerAdapter extends RecyclerView.Adapter<ReviewerAdapter.ViewHolder> {

    private final List<QuestionModel> questionList;

    public ReviewerAdapter(List<QuestionModel> questionList) {
        this.questionList = questionList;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_reviewer_question, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        QuestionModel q = questionList.get(position);
        
        holder.tvQuestionNum.setText(String.valueOf(position + 1));
        holder.tvQuestionText.setText(q.getQuestionText());
        holder.tvOptionA.setText(q.getOptionA());
        holder.tvOptionB.setText(q.getOptionB());
        holder.tvOptionC.setText(q.getOptionC());
        holder.tvOptionD.setText(q.getOptionD());

        // Reset backgrounds and icons
        holder.containerA.setBackgroundResource(R.drawable.bg_option_neutral);
        holder.containerB.setBackgroundResource(R.drawable.bg_option_neutral);
        holder.containerC.setBackgroundResource(R.drawable.bg_option_neutral);
        holder.containerD.setBackgroundResource(R.drawable.bg_option_neutral);

        holder.ivCheckA.setVisibility(View.GONE);
        holder.ivCheckB.setVisibility(View.GONE);
        holder.ivCheckC.setVisibility(View.GONE);
        holder.ivCheckD.setVisibility(View.GONE);

        holder.tvOptionA.setTextColor(0xFF333333);
        holder.tvOptionB.setTextColor(0xFF333333);
        holder.tvOptionC.setTextColor(0xFF333333);
        holder.tvOptionD.setTextColor(0xFF333333);

        // Highlight correct option based on "A", "B", "C", "D" correct_option value
        String correct = q.getCorrectOption();
        if (correct != null) {
            correct = correct.trim().toUpperCase();
            if (correct.equals("A")) {
                holder.containerA.setBackgroundResource(R.drawable.bg_option_correct);
                holder.ivCheckA.setVisibility(View.VISIBLE);
                holder.tvOptionA.setTextColor(0xFF2E7D32); // Darker Green
            } else if (correct.equals("B")) {
                holder.containerB.setBackgroundResource(R.drawable.bg_option_correct);
                holder.ivCheckB.setVisibility(View.VISIBLE);
                holder.tvOptionB.setTextColor(0xFF2E7D32);
            } else if (correct.equals("C")) {
                holder.containerC.setBackgroundResource(R.drawable.bg_option_correct);
                holder.ivCheckC.setVisibility(View.VISIBLE);
                holder.tvOptionC.setTextColor(0xFF2E7D32);
            } else if (correct.equals("D")) {
                holder.containerD.setBackgroundResource(R.drawable.bg_option_correct);
                holder.ivCheckD.setVisibility(View.VISIBLE);
                holder.tvOptionD.setTextColor(0xFF2E7D32);
            }
        }
    }

    @Override
    public int getItemCount() {
        return questionList.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvQuestionNum, tvQuestionText;
        TextView tvOptionA, tvOptionB, tvOptionC, tvOptionD;
        LinearLayout containerA, containerB, containerC, containerD;
        ImageView ivCheckA, ivCheckB, ivCheckC, ivCheckD;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvQuestionNum = itemView.findViewById(R.id.tvQuestionNum);
            tvQuestionText = itemView.findViewById(R.id.tvQuestionText);
            
            tvOptionA = itemView.findViewById(R.id.tvOptionA);
            tvOptionB = itemView.findViewById(R.id.tvOptionB);
            tvOptionC = itemView.findViewById(R.id.tvOptionC);
            tvOptionD = itemView.findViewById(R.id.tvOptionD);

            containerA = itemView.findViewById(R.id.containerOptionA);
            containerB = itemView.findViewById(R.id.containerOptionB);
            containerC = itemView.findViewById(R.id.containerOptionC);
            containerD = itemView.findViewById(R.id.containerOptionD);

            ivCheckA = itemView.findViewById(R.id.ivCheckA);
            ivCheckB = itemView.findViewById(R.id.ivCheckB);
            ivCheckC = itemView.findViewById(R.id.ivCheckC);
            ivCheckD = itemView.findViewById(R.id.ivCheckD);
        }
    }
}
