package com.example.drivesmart;

import androidx.appcompat.app.AppCompatActivity;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.Toast;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;

import java.util.ArrayList;
import java.util.List;

public class SubscriptionActivity extends AppCompatActivity implements PurchasesUpdatedListener {

    private BillingClient billingClient;
    private Button btnMonthly, btnYearly, btnSkip;

    private static final String MONTHLY_SKU = "drivesmart_monthly";
    private static final String YEARLY_SKU = "drivesmart_yearly";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_subscription);

        btnMonthly = findViewById(R.id.btnMonthly);
        btnYearly = findViewById(R.id.btnYearly);
        btnSkip = findViewById(R.id.btnSkip);

        initBillingClient();

        btnMonthly.setOnClickListener(v ->
                launchPurchaseFlow(MONTHLY_SKU, "Monthly subscription"));

        btnYearly.setOnClickListener(v ->
                launchPurchaseFlow(YEARLY_SKU, "Yearly subscription"));

        btnSkip.setOnClickListener(v -> skipSubscription());
    }

    private void initBillingClient() {
        billingClient = BillingClient.newBuilder(this)
                .setListener(this)
                .enablePendingPurchases()
                .build();

        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult billingResult) {
                if (billingResult.getResponseCode() ==
                        BillingClient.BillingResponseCode.OK) {

                    queryProductDetails();
                } else {
                    Toast.makeText(SubscriptionActivity.this,
                            "Billing setup failed",
                            Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                // Optional: retry connection
            }
        });
    }

    private void queryProductDetails() {

        List<QueryProductDetailsParams.Product> productList =
                new ArrayList<>();

        productList.add(
                QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(MONTHLY_SKU)
                        .setProductType(BillingClient.ProductType.SUBS)
                        .build()
        );

        productList.add(
                QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(YEARLY_SKU)
                        .setProductType(BillingClient.ProductType.SUBS)
                        .build()
        );

        QueryProductDetailsParams params =
                QueryProductDetailsParams.newBuilder()
                        .setProductList(productList)
                        .build();

        billingClient.queryProductDetailsAsync(params,
                (billingResult, productDetailsList) -> {

                    if (billingResult.getResponseCode() ==
                            BillingClient.BillingResponseCode.OK &&
                            productDetailsList != null) {

                        // You can cache product details here if needed
                    }
                });
    }

    private void launchPurchaseFlow(String skuId, String planName) {

        List<QueryProductDetailsParams.Product> productList =
                new ArrayList<>();

        productList.add(
                QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(skuId)
                        .setProductType(BillingClient.ProductType.SUBS)
                        .build()
        );

        QueryProductDetailsParams params =
                QueryProductDetailsParams.newBuilder()
                        .setProductList(productList)
                        .build();

        billingClient.queryProductDetailsAsync(params,
                (billingResult, productDetailsList) -> {

                    if (billingResult.getResponseCode() ==
                            BillingClient.BillingResponseCode.OK &&
                            productDetailsList != null &&
                            !productDetailsList.isEmpty()) {

                        ProductDetails productDetails =
                                productDetailsList.get(0);

                        launchBillingFlow(productDetails);

                    } else {
                        Toast.makeText(SubscriptionActivity.this,
                                "Failed to load " + planName,
                                Toast.LENGTH_SHORT).show();
                    }
                });
    }

    private void launchBillingFlow(ProductDetails productDetails) {

        String offerToken = null;

        if (productDetails.getSubscriptionOfferDetails() != null &&
                !productDetails.getSubscriptionOfferDetails().isEmpty()) {

            offerToken = productDetails
                    .getSubscriptionOfferDetails()
                    .get(0)
                    .getOfferToken();
        }

        BillingFlowParams.ProductDetailsParams.Builder paramsBuilder =
                BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(productDetails);

        if (offerToken != null) {
            paramsBuilder.setOfferToken(offerToken);
        }

        List<BillingFlowParams.ProductDetailsParams> paramsList =
                new ArrayList<>();

        paramsList.add(paramsBuilder.build());

        BillingFlowParams billingFlowParams =
                BillingFlowParams.newBuilder()
                        .setProductDetailsParamsList(paramsList)
                        .build();

        billingClient.launchBillingFlow(this, billingFlowParams);
    }

    private void skipSubscription() {
        Intent intent =
                new Intent(this, User_homepage.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK |
                Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }

    @Override
    public void onPurchasesUpdated(BillingResult billingResult,
                                   List<Purchase> purchases) {

        if (billingResult.getResponseCode() ==
                BillingClient.BillingResponseCode.OK &&
                purchases != null) {

            for (Purchase purchase : purchases) {
                handlePurchase(purchase);
            }

        } else if (billingResult.getResponseCode() ==
                BillingClient.BillingResponseCode.USER_CANCELED) {

            Toast.makeText(this,
                    "Subscription cancelled",
                    Toast.LENGTH_SHORT).show();

        } else {

            Toast.makeText(this,
                    "Purchase failed: " +
                            billingResult.getDebugMessage(),
                    Toast.LENGTH_SHORT).show();
        }
    }

    private void handlePurchase(Purchase purchase) {

        if (purchase.getPurchaseState() ==
                Purchase.PurchaseState.PURCHASED) {

            if (!purchase.isAcknowledged()) {
                Toast.makeText(this,
                        "Subscription purchased successfully!",
                        Toast.LENGTH_SHORT).show();
            }

            Intent intent =
                    new Intent(this, User_homepage.class);

            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK |
                    Intent.FLAG_ACTIVITY_CLEAR_TASK);

            startActivity(intent);
            finish();

        } else if (purchase.getPurchaseState() ==
                Purchase.PurchaseState.PENDING) {

            Toast.makeText(this,
                    "Subscription pending...",
                    Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onDestroy() {
        if (billingClient != null) {
            billingClient.endConnection();
        }
        super.onDestroy();
    }
}