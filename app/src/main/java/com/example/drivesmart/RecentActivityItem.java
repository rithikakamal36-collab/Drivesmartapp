package com.example.drivesmart;

public class RecentActivityItem {
    private String title;
    private String meta;

    public RecentActivityItem(String title, String meta) {
        this.title = title;
        this.meta = meta;
    }

    public String getTitle() {
        return title;
    }

    public String getMeta() {
        return meta;
    }
}
