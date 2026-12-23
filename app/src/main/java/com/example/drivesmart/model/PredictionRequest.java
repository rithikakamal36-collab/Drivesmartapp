package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class PredictionRequest {
    @SerializedName("road_rules_score")
    private int roadRulesScore;

    @SerializedName("traffic_rules_score")
    private int trafficRulesScore;

    public PredictionRequest(int roadRulesScore, int trafficRulesScore) {
        this.roadRulesScore = roadRulesScore;
        this.trafficRulesScore = trafficRulesScore;
    }

    public int getRoadRulesScore() {
        return roadRulesScore;
    }

    public void setRoadRulesScore(int roadRulesScore) {
        this.roadRulesScore = roadRulesScore;
    }

    public int getTrafficRulesScore() {
        return trafficRulesScore;
    }

    public void setTrafficRulesScore(int trafficRulesScore) {
        this.trafficRulesScore = trafficRulesScore;
    }
}
