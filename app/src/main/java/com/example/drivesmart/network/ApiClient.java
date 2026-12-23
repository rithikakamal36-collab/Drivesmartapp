package com.example.drivesmart.network;

import okhttp3.OkHttpClient;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class ApiClient {
    // If running on Android emulator, use 10.0.2.2 to reach the host machine where XAMPP runs
    private static final String BASE_URL = "https://noncolorable-streamlined-luther.ngrok-free.dev/drivesmart/";
    private static Retrofit retrofit = null;

    public static Retrofit getClient() {
        if (retrofit == null) {
            OkHttpClient httpClient = new OkHttpClient.Builder()
                .addInterceptor(chain -> chain.proceed(
                    chain.request().newBuilder()
                        .header("ngrok-skip-browser-warning", "true")
                        .build()))
                .build();

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                .client(httpClient)
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }
}
