package com.example.drivesmart;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class BookedSlotAdapter extends RecyclerView.Adapter<BookedSlotAdapter.BookedSlotViewHolder> {

    private List<BookedSlot> bookedSlotList;

    public BookedSlotAdapter(List<BookedSlot> bookedSlotList) {
        this.bookedSlotList = bookedSlotList;
    }

    @NonNull
    @Override
    public BookedSlotViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View itemView = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_booked_slot, parent, false);
        return new BookedSlotViewHolder(itemView);
    }

    @Override
    public void onBindViewHolder(@NonNull BookedSlotViewHolder holder, int position) {
        BookedSlot bookedSlot = bookedSlotList.get(position);
        holder.tvStudentName.setText(bookedSlot.getStudentName());
        holder.tvContact.setText(bookedSlot.getContact());
        holder.tvStatus.setText(bookedSlot.getStatus());
    }

    @Override
    public int getItemCount() {
        return bookedSlotList.size();
    }

    public static class BookedSlotViewHolder extends RecyclerView.ViewHolder {
        public TextView tvStudentName, tvContact, tvStatus;

        public BookedSlotViewHolder(View view) {
            super(view);
            tvStudentName = view.findViewById(R.id.tvStudentName);
            tvContact = view.findViewById(R.id.tvContact);
            tvStatus = view.findViewById(R.id.tvStatus);
        }
    }
}
