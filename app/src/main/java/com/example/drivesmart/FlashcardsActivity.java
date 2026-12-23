package com.example.drivesmart;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ObjectAnimator;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import java.util.ArrayList;
import java.util.List;

public class FlashcardsActivity extends AppCompatActivity {

    private ImageView ivBack, ivCardImage;
    private TextView tvProgressText, tvMasteryCount;
    private TextView tvFrontCategory, tvBackCategory;
    private TextView tvCardTitle, tvCardDescription, tvDrivingAction;
    private ProgressBar flashcardProgressBar, imageProgressBar;
    private CardView cardFlashcard;
    private View layoutFront, layoutBack;
    private Button btnStudyAgain, btnGotIt, btnPrev, btnNext;

    private List<Flashcard> flashcards = new ArrayList<>();
    private int currentIndex = 0;
    private boolean isShowingFront = true;
    private boolean[] masteredCards;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_flashcards);

        // Initialize Views
        ivBack = findViewById(R.id.ivBack);
        ivCardImage = findViewById(R.id.ivCardImage);
        tvProgressText = findViewById(R.id.tvProgressText);
        tvMasteryCount = findViewById(R.id.tvMasteryCount);
        tvFrontCategory = findViewById(R.id.tvFrontCategory);
        tvBackCategory = findViewById(R.id.tvBackCategory);
        tvCardTitle = findViewById(R.id.tvCardTitle);
        tvCardDescription = findViewById(R.id.tvCardDescription);
        tvDrivingAction = findViewById(R.id.tvDrivingAction);
        flashcardProgressBar = findViewById(R.id.flashcardProgressBar);
        imageProgressBar = findViewById(R.id.imageProgressBar);
        cardFlashcard = findViewById(R.id.cardFlashcard);
        layoutFront = findViewById(R.id.layoutFront);
        layoutBack = findViewById(R.id.layoutBack);
        btnStudyAgain = findViewById(R.id.btnStudyAgain);
        btnGotIt = findViewById(R.id.btnGotIt);
        btnPrev = findViewById(R.id.btnPrev);
        btnNext = findViewById(R.id.btnNext);

        // Populate Deck with Local Drawables
        loadFlashcardData();
        masteredCards = new boolean[flashcards.size()];

        // Click Listeners
        if (ivBack != null) {
            ivBack.setOnClickListener(v -> finish());
        }

        if (cardFlashcard != null) {
            cardFlashcard.setOnClickListener(v -> flipCard());
        }

        if (btnPrev != null) {
            btnPrev.setOnClickListener(v -> navigatePrevious());
        }

        if (btnNext != null) {
            btnNext.setOnClickListener(v -> navigateNext());
        }

        if (btnGotIt != null) {
            btnGotIt.setOnClickListener(v -> markAsMastered());
        }

        if (btnStudyAgain != null) {
            btnStudyAgain.setOnClickListener(v -> markAsStudyAgain());
        }

        // Load first card
        updateCardView();
    }

    private void loadFlashcardData() {
        // Indian/Standard Traffic Signs and Hand Signals mapped directly to local vector drawables
        flashcards.add(new Flashcard(
                "REGULATORY SIGN",
                "Stop Sign",
                "The octagonal red Stop sign requires drivers to come to a complete stop before the stop line, zebra crossing, or intersection. Yield right-of-way to all pedestrians and crossing traffic.",
                "Slow down smoothly, bring the vehicle to a full halt behind the line, scan left-right-left, and proceed only when 100% safe.",
                R.drawable.ic_sign_stop
        ));

        flashcards.add(new Flashcard(
                "REGULATORY SIGN",
                "Speed Limit 50 km/h",
                "A white circle with a bold red border and number 50. Indicates the absolute maximum legal speed permitted on this stretch of road under ideal conditions.",
                "Adjust your accelerator. Never exceed 50 km/h. Slow down further if it is raining, foggy, or in highly populated areas.",
                R.drawable.ic_sign_speed_limit
        ));

        flashcards.add(new Flashcard(
                "REGULATORY SIGN",
                "Give Way / Yield",
                "An inverted triangle with a red border and white center. Directs drivers to yield the right-of-way to all crossing or oncoming vehicles on the main road.",
                "Slow down significantly or stop if necessary. Let other vehicles pass first before merging or crossing safely.",
                R.drawable.ic_sign_give_way
        ));

        flashcards.add(new Flashcard(
                "REGULATORY SIGN",
                "No Entry",
                "A red circle with a thick horizontal white bar in the middle. Indicates that entry is strictly prohibited for all motor vehicles into this street or lane.",
                "Do not drive past this sign. Look for alternative routes and proceed to detour around the restricted street.",
                R.drawable.ic_sign_no_entry
        ));

        flashcards.add(new Flashcard(
                "WARNING SIGN",
                "Right Hand Curve Ahead",
                "An equilateral triangle with a red border depicting a curved arrow pointing to the right. Warns of a sharp curve to the right ahead.",
                "Reduce your speed before entering the curve. Keep to the left of the lane and do not attempt to overtake any vehicles until back on a straight road.",
                R.drawable.ic_sign_right_curve
        ));

        flashcards.add(new Flashcard(
                "WARNING SIGN",
                "Pedestrian Crossing",
                "A triangular sign illustrating a pedestrian walking on a zebra crossing. Warns that a designated foot-crossing is immediately ahead.",
                "Be highly alert. Look out for pedestrians on the sidewalk. Slow down and prepare to come to a stop if someone steps onto the zebra crossing.",
                R.drawable.ic_sign_pedestrian
        ));

        flashcards.add(new Flashcard(
                "WARNING SIGN",
                "School Ahead",
                "A triangular warning sign showing two school children running. Indicates that a school is nearby and children are likely to cross.",
                "Slow down to school-zone speeds. Be ready for children to run into the street suddenly. Do not sound the horn unnecessarily near school zones.",
                R.drawable.ic_sign_school
        ));

        flashcards.add(new Flashcard(
                "HAND SIGNAL",
                "Right Turn Signal",
                "The driver extends their right arm straight out of the window horizontally, palm facing forward. Signals a definite intent to turn right.",
                "Check mirrors, extend arm out fully, activate right indicator, check blind spots, and make a safe right turn.",
                R.drawable.ic_hand_right
        ));

        flashcards.add(new Flashcard(
                "HAND SIGNAL",
                "Left Turn Signal",
                "The driver extends their arm out the window and bends it upwards at a 90-degree angle, or sweeps their arm in a circular motion pointing left. Signals intent to turn left.",
                "Check mirrors, extend and bend/sweep arm to signal left, activate left indicator, and turn when clear.",
                R.drawable.ic_hand_left
        ));

        flashcards.add(new Flashcard(
                "HAND SIGNAL",
                "Stop / Slow Down Signal",
                "The driver extends their arm out of the window horizontally, and slowly waves it up and down. Signals an intent to stop or slow down current speed.",
                "Check rearview mirror to ensure trailing vehicles have noticed, wave arm up and down, and press brake pedal smoothly to decelerate.",
                R.drawable.ic_hand_stop
        ));
    }

    private void updateCardView() {
        if (flashcards.isEmpty()) return;

        // Reset to front face initially without animation
        layoutBack.setVisibility(View.GONE);
        layoutFront.setVisibility(View.VISIBLE);
        isShowingFront = true;

        Flashcard current = flashcards.get(currentIndex);

        // Bind Front
        tvFrontCategory.setText(current.getCategory());
        // Set badge color depending on category
        if ("REGULATORY SIGN".equals(current.getCategory())) {
            tvFrontCategory.setTextColor(android.graphics.Color.parseColor("#DC3545"));
        } else if ("WARNING SIGN".equals(current.getCategory())) {
            tvFrontCategory.setTextColor(android.graphics.Color.parseColor("#FF8C3A"));
        } else {
            tvFrontCategory.setTextColor(android.graphics.Color.parseColor("#4D77FF"));
        }

        // Bind Back
        tvBackCategory.setText(current.getCategory());
        tvBackCategory.setTextColor(tvFrontCategory.getTextColors());
        tvCardTitle.setText(current.getTitle());
        tvCardDescription.setText(current.getDescription());
        tvDrivingAction.setText(current.getAction());

        // Load local vector drawable instantly
        if (ivCardImage != null) {
            ivCardImage.setImageResource(current.getImageResId());
        }
        if (imageProgressBar != null) {
            imageProgressBar.setVisibility(View.GONE);
        }

        // Update indicators
        tvProgressText.setText("Card " + (currentIndex + 1) + " of " + flashcards.size());
        if (flashcardProgressBar != null) {
            flashcardProgressBar.setMax(flashcards.size());
            flashcardProgressBar.setProgress(currentIndex + 1);
        }

        updateMasteryUI();

        // Manage Prev/Next enabled state
        if (btnPrev != null) btnPrev.setEnabled(currentIndex > 0);
        if (btnNext != null) btnNext.setEnabled(currentIndex < flashcards.size() - 1);
    }

    private void flipCard() {
        float start, end;
        if (isShowingFront) {
            start = 0f;
            end = 180f;
        } else {
            start = 180f;
            end = 0f;
        }

        ObjectAnimator animator = ObjectAnimator.ofFloat(cardFlashcard, "rotationY", start, end);
        animator.setDuration(400);
        animator.addListener(new AnimatorListenerAdapter() {
            @Override
            public void onAnimationEnd(Animator animation) {
                super.onAnimationEnd(animation);
                // Reset card rotation so clicking is normal and text isn't mirrored
                cardFlashcard.setRotationY(0);
            }
        });

        animator.addUpdateListener(animation1 -> {
            float val = (float) animation1.getAnimatedValue();
            if (isShowingFront) {
                if (val >= 90 && layoutFront.getVisibility() == View.VISIBLE) {
                    layoutFront.setVisibility(View.GONE);
                    layoutBack.setVisibility(View.VISIBLE);
                    isShowingFront = false;
                }
            } else {
                if (val <= 90 && layoutBack.getVisibility() == View.VISIBLE) {
                    layoutBack.setVisibility(View.GONE);
                    layoutFront.setVisibility(View.VISIBLE);
                    isShowingFront = true;
                }
            }
        });
        animator.start();
    }

    private void navigatePrevious() {
        if (currentIndex > 0) {
            currentIndex--;
            updateCardView();
        }
    }

    private void navigateNext() {
        if (currentIndex < flashcards.size() - 1) {
            currentIndex++;
            updateCardView();
        }
    }

    private void markAsMastered() {
        masteredCards[currentIndex] = true;
        updateMasteryUI();
        Toast.makeText(this, "Marked as Mastered! ✓", Toast.LENGTH_SHORT).show();

        // Auto advance to next card after 600ms
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (currentIndex < flashcards.size() - 1) {
                navigateNext();
            } else {
                Toast.makeText(this, "Great job! You have studied the entire deck!", Toast.LENGTH_LONG).show();
            }
        }, 600);
    }

    private void markAsStudyAgain() {
        masteredCards[currentIndex] = false;
        updateMasteryUI();
        Toast.makeText(this, "Marked to study again.", Toast.LENGTH_SHORT).show();

        // Advance to next card if not the last one
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (currentIndex < flashcards.size() - 1) {
                navigateNext();
            }
        }, 600);
    }

    private void updateMasteryUI() {
        int masteredCount = 0;
        for (boolean mastered : masteredCards) {
            if (mastered) masteredCount++;
        }

        if (tvMasteryCount != null) {
            tvMasteryCount.setText("Got It: " + masteredCount + "/" + flashcards.size());
        }

        // Style the active recall buttons if mastered
        if (masteredCards[currentIndex]) {
            if (btnGotIt != null) btnGotIt.setText("Got It! ✓ (Saved)");
        } else {
            if (btnGotIt != null) btnGotIt.setText("Got It! ✓");
        }
    }

    // Inner class representing each Flashcard
    private static class Flashcard {
        private String category;
        private String title;
        private String description;
        private String action;
        private int imageResId;

        public Flashcard(String category, String title, String description, String action, int imageResId) {
            this.category = category;
            this.title = title;
            this.description = description;
            this.action = action;
            this.imageResId = imageResId;
        }

        public String getCategory() { return category; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public String getAction() { return action; }
        public int getImageResId() { return imageResId; }
    }
}
