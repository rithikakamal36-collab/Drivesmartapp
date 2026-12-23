package com.example.drivesmart.model;

import com.google.gson.annotations.SerializedName;

public class PredictionResponse {
    @SerializedName("prediction")
    private String prediction;

    @SerializedName("confidence")
    private float confidence;

    public String getPrediction() {
        return prediction;
    }

    public void setPrediction(String prediction) {
        this.prediction = prediction;
    }

    public float getConfidence() {
        return confidence;
    }

    public void setConfidence(float confidence) {
        this.confidence = confidence;
    }
}
