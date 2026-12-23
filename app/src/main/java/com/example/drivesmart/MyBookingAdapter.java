package com.example.drivesmart;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.drivesmart.model.MyBooking;

import java.util.List;

public class MyBookingAdapter extends RecyclerView.Adapter<MyBookingAdapter.ViewHolder> {

    private List<MyBooking> bookings;
    private OnBookingActionListener listener;

    public interface OnBookingActionListener {
        void onCancel(MyBooking booking);
        void onReschedule(MyBooking booking);
    }

    public MyBookingAdapter(List<MyBooking> bookings, OnBookingActionListener listener) {
        this.bookings = bookings;
        this.listener = listener;
    }

    public void updateList(List<MyBooking> newBookings) {
        this.bookings = newBookings;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_my_booking, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        MyBooking booking = bookings.get(position);
        holder.tvDate.setText("Date: " + booking.getBookingDate());
        holder.tvTime.setText("Time: " + booking.getBookingTime());
        holder.tvInstructor.setText("Instructor: " + booking.getInstructor());
        holder.tvVehicle.setText("Vehicle: " + booking.getVehicle());
        
        String status = booking.getStatus().toUpperCase();
        holder.tvStatus.setText(status);

        if (status.equals("UPCOMING")) {
            holder.actionLayout.setVisibility(View.VISIBLE);
            holder.tvStatus.setTextColor(0xFF4CAF50); // Green
        } else if (status.equals("CANCELLED")) {
            holder.actionLayout.setVisibility(View.GONE);
            holder.tvStatus.setTextColor(0xFFF44336); // Red
        } else {
            holder.actionLayout.setVisibility(View.GONE);
            holder.tvStatus.setTextColor(0xFF2196F3); // Blue for completed
        }

        holder.btnCancel.setOnClickListener(v -> listener.onCancel(booking));
        holder.btnReschedule.setOnClickListener(v -> listener.onReschedule(booking));
    }

    @Override
    public int getItemCount() {
        return bookings.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvDate, tvTime, tvInstructor, tvVehicle, tvStatus;
        TextView btnCancel, btnReschedule;
        LinearLayout actionLayout;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvDate = itemView.findViewById(R.id.tvDate);
            tvTime = itemView.findViewById(R.id.tvTime);
            tvInstructor = itemView.findViewById(R.id.tvInstructor);
            tvVehicle = itemView.findViewById(R.id.tvVehicle);
            tvStatus = itemView.findViewById(R.id.tvStatus);
            btnCancel = itemView.findViewById(R.id.btnCancel);
            btnReschedule = itemView.findViewById(R.id.btnReschedule);
            actionLayout = itemView.findViewById(R.id.actionLayout);
        }
    }
}
