package com.anmexampro;

import android.app.Activity;
import android.app.Dialog;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    private WebView webView;
    private final int purple = Color.rgb(48, 16, 95);
    private final int violet = Color.rgb(112, 65, 200);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(purple);
        getWindow().setNavigationBarColor(purple);
        webView = new WebView(this);
        webView.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(0, insets.getSystemWindowInsetTop(), 0, insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(webView);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        webView.setBackgroundColor(Color.rgb(250, 247, 255));
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient());
        if (savedInstanceState == null) webView.loadUrl("https://tejaswase-glitch.github.io/anm-exampro/");
        else webView.restoreState(savedInstanceState);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    private GradientDrawable rounded(int color, int radius) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(color);
        shape.setCornerRadius(radius);
        return shape;
    }

    private TextView text(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        t.setTypeface(Typeface.DEFAULT, bold ? Typeface.BOLD : Typeface.NORMAL);
        return t;
    }

    private void showExitDialog() {
        Dialog dialog = new Dialog(this);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER_HORIZONTAL);
        panel.setPadding(26, 26, 26, 22);
        panel.setBackground(rounded(Color.WHITE, 30));

        TextView emblem = text("✚", 30, Color.WHITE, true);
        emblem.setBackground(rounded(violet, 22));
        LinearLayout.LayoutParams emblemParams = new LinearLayout.LayoutParams(74, 74);
        emblemParams.bottomMargin = 12;
        panel.addView(emblem, emblemParams);

        TextView brand = text("ANM EXAMPRO", 12, violet, true);
        brand.setLetterSpacing(0.16f);
        panel.addView(brand);

        TextView title = text("Leaving so soon?", 23, purple, true);
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(-1, -2);
        titleParams.topMargin = 8;
        panel.addView(title, titleParams);

        TextView message = text("Do you want to exit ANM ExamPro?", 15, Color.rgb(98, 85, 116), false);
        LinearLayout.LayoutParams messageParams = new LinearLayout.LayoutParams(-1, -2);
        messageParams.topMargin = 8;
        messageParams.bottomMargin = 22;
        panel.addView(message, messageParams);

        LinearLayout actions = new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        TextView stay = text("No, stay here", 14, Color.rgb(88, 51, 154), true);
        stay.setBackground(rounded(Color.rgb(244, 237, 255), 16));
        TextView exit = text("Yes, exit", 14, Color.WHITE, true);
        exit.setBackground(rounded(violet, 16));
        LinearLayout.LayoutParams buttonParams = new LinearLayout.LayoutParams(0, 54, 1);
        buttonParams.setMargins(4, 0, 4, 0);
        actions.addView(stay, buttonParams);
        actions.addView(exit, buttonParams);
        panel.addView(actions);

        dialog.setContentView(panel);
        dialog.setCancelable(true);
        dialog.show();
        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            dialog.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels * 0.88f), -2);
        }
        stay.setOnClickListener(v -> dialog.dismiss());
        exit.setOnClickListener(v -> { dialog.dismiss(); finish(); });
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        showExitDialog();
    }
}
