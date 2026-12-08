package com.anmexampro;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView webView;
    private final int purple = Color.rgb(48, 16, 95);

    public class AndroidBridge {
        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> finish());
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(purple);
        getWindow().setNavigationBarColor(purple);
        getWindow().getDecorView().setSystemUiVisibility(0);

        webView = new WebView(this);
        setContentView(webView);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        webView.setBackgroundColor(Color.rgb(250, 247, 255));
        webView.addJavascriptInterface(new AndroidBridge(), "Android");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient());

        if (savedInstanceState == null) {
            webView.loadUrl("https://tejaswase-glitch.github.io/anm-exampro/");
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript(
            "(window.isExitNoticeOpen && window.isExitNoticeOpen()) ? 'open' : 'closed'",
            result -> {
                if ("\"open\"".equals(result)) {
                    webView.evaluateJavascript("window.dismissExitNoticeFromAndroid && window.dismissExitNoticeFromAndroid()", null);
                } else if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    webView.evaluateJavascript("window.showExitNoticeFromAndroid && window.showExitNoticeFromAndroid()", null);
                }
            }
        );
    }
}
