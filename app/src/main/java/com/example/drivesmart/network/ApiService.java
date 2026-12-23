package com.example.drivesmart.network;

import com.example.drivesmart.model.LoginRequest;
import com.example.drivesmart.model.LoginResponse;
import com.example.drivesmart.model.SignupRequest;
import com.example.drivesmart.model.SignupResponse;
import com.example.drivesmart.model.BookSlotRequest;
import com.example.drivesmart.model.BookSlotResponse;
import com.example.drivesmart.model.GetBookingsResponse;
import com.example.drivesmart.model.CancelBookingRequest;
import com.example.drivesmart.model.RescheduleBookingRequest;
import com.example.drivesmart.model.ActionResponse;
import com.example.drivesmart.model.ProfileResponse;
import com.example.drivesmart.model.UpdateProfileRequest;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;
import retrofit2.http.Query;

public interface ApiService {
    @POST("signup.php")
    Call<SignupResponse> signup(@Body SignupRequest request);

    @POST("login.php")
    Call<LoginResponse> login(@Body LoginRequest request);

    @POST("book_slot.php")
    Call<BookSlotResponse> bookSlot(@Body BookSlotRequest request);

    @GET("get_user_bookings.php")
    Call<GetBookingsResponse> getUserBookings(@Query("email") String email, @Query("status") String status);

    @POST("cancel_booking.php")
    Call<ActionResponse> cancelBooking(@Body CancelBookingRequest request);

    @POST("reschedule_booking.php")
    Call<ActionResponse> rescheduleBooking(@Body RescheduleBookingRequest request);

    @GET("get_profile.php")
    Call<ProfileResponse> getProfile(@Query("email") String email, @Query("user_id") String userId);


    @GET("get_user_test_stats.php")
    Call<com.example.drivesmart.model.TestStatsResponse> getUserTestStats(@Query("email") String email);

    @GET("get_test_questions.php")
    Call<com.example.drivesmart.model.TestQuestionsResponse> getTestQuestions(@Query("test_id") int testId);

    @POST("save_test_result.php")
    Call<ActionResponse> saveTestResult(@Body com.example.drivesmart.model.SaveTestResultRequest request);

    @POST("update_profile.php")
    Call<ActionResponse> updateProfile(@Body UpdateProfileRequest request);

    @POST("admin_login.php")
    Call<com.example.drivesmart.model.AdminLoginResponse> adminLogin(@Body com.example.drivesmart.model.AdminLoginRequest request);

    @GET("admin_get_users.php")
    Call<com.example.drivesmart.model.AdminUsersResponse> getAdminUsers();

    @GET("admin_get_bookings.php")
    Call<com.example.drivesmart.model.AdminBookingsResponse> getAdminBookings();

    @POST("admin_reset_password.php")
    Call<ActionResponse> adminResetPassword(@Body com.example.drivesmart.model.AdminResetPasswordRequest request);

    @POST("forgot_password.php")
    Call<ActionResponse> userResetPassword(@Body com.example.drivesmart.model.UserResetPasswordRequest request);

    @POST("predict_result.php")
    Call<com.example.drivesmart.model.PredictionResponse> predictResult(@Body com.example.drivesmart.model.PredictionRequest request);
}
