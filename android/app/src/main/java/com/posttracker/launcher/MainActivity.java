package com.posttracker.launcher;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import org.json.JSONObject;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public class MainActivity extends Activity {
    private static final String ORIGIN = "https://posttracker-6897a.web.app";
    private static final int EXPORT_REQUEST = 350;
    private WebView web;
    private CancellationSignal loginSignal;
    private String pendingExport;
    private boolean admin;
    private boolean destroyed;

    private boolean trustedOrigin(Uri uri) {
        return uri != null && "https".equals(uri.getScheme())
            && "posttracker-6897a.web.app".equals(uri.getHost())
            && uri.getUserInfo() == null
            && (uri.getPort() == -1 || uri.getPort() == 443);
    }

    private boolean allowedPage(Uri uri) {
        if (!trustedOrigin(uri)) return false;
        String path = uri.getPath();
        return admin ? ("/admin/".equals(path) || "/admin".equals(path) || "/admin/index.html".equals(path))
            : ("/".equals(path) || "/index.html".equals(path));
    }

    // Only canonical Instagram profile URLs may leave the client WebView.
    private boolean openInstagram(Uri uri) {
        if (admin || uri == null || !"https".equals(uri.getScheme())
            || !"www.instagram.com".equals(uri.getHost()) || uri.getUserInfo() != null
            || uri.getPort() != -1 || uri.getQuery() != null || uri.getFragment() != null
            || uri.getEncodedPath() == null || !uri.getEncodedPath().matches("/[A-Za-z0-9_.]{1,30}/")) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (Exception e) {
            Toast.makeText(this, "No app available to open Instagram.", Toast.LENGTH_LONG).show();
        }
        return true;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        admin = getPackageName().endsWith(".admin");
        Uri start = Uri.parse(getString(R.string.app_url));
        if (!allowedPage(start)) {
            Toast.makeText(this, "Incorrect PostTracker website configuration.", Toast.LENGTH_LONG).show();
            finish(); return;
        }
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        web.setSaveEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, keyboard.bottom));
                return WindowInsets.CONSUMED;
            });
            root.requestApplyInsets();
        }
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setUserAgentString(settings.getUserAgentString() + " PostTrackerNative/3.8");
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;
                if (request.hasGesture() && openInstagram(request.getUrl())) return true;
                return !allowedPage(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri uri = Uri.parse(url);
                if (openInstagram(uri)) return true;
                return !allowedPage(uri);
            }
            @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
                if (loginSignal != null) { loginSignal.cancel(); loginSignal = null; }
                if (!allowedPage(Uri.parse(url))) v.stopLoading();
            }
        });
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            new android.app.AlertDialog.Builder(this).setTitle("Update required")
                .setMessage("Update Android System WebView and reopen PostTracker.")
                .setPositiveButton("Close", (d, w) -> finish()).setCancelable(false).show();
            return;
        }
        WebViewCompat.addWebMessageListener(web, "PostTrackerNative", Collections.singleton(ORIGIN),
            (view, message, origin, isMainFrame, reply) -> {
                if (destroyed || !isMainFrame || !trustedOrigin(origin) || view.getUrl() == null
                    || !allowedPage(Uri.parse(view.getUrl()))) return;
                try {
                    JSONObject request = new JSONObject(message.getData());
                    String id = request.optString("id");
                    if (id.isEmpty() || id.length() > 100) return;
                    switch (request.optString("action")) {
                        case "googleSignIn": signIn(id, reply); break;
                        case "exportData":
                            if (!admin) exportData(id, reply, request.optString("data"));
                            else respond(reply, id, "error", "Export unavailable in admin app.");
                            break;
                        default: respond(reply, id, "error", "Unsupported action.");
                    }
                } catch (Exception ignored) { /* Never log messages or credentials. */ }
            });
        web.loadUrl(start.toString());
    }

    private void respond(JavaScriptReplyProxy reply, String id, String key, String value) {
        if (destroyed) return;
        try { reply.postMessage(new JSONObject().put("id", id).put(key, value).toString()); }
        catch (Exception ignored) { /* Page may have been closed. */ }
    }

    private void signIn(String id, JavaScriptReplyProxy reply) {
        if (loginSignal != null) { respond(reply, id, "error", "Sign-in already open."); return; }
        CancellationSignal signal = new CancellationSignal();
        loginSignal = signal;
        try {
            GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(
                getString(R.string.default_web_client_id)).build();
            GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
            CredentialManager.create(this).getCredentialAsync(this, request, signal, this::runOnUiThread,
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override public void onResult(GetCredentialResponse result) {
                        if (destroyed || loginSignal != signal) return;
                        loginSignal = null;
                        try {
                            Credential c = result.getCredential();
                            if (!(c instanceof CustomCredential) || !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType()))
                                throw new IllegalArgumentException();
                            String token = GoogleIdTokenCredential.createFrom(c.getData()).getIdToken();
                            respond(reply, id, "idToken", token);
                        } catch (Exception e) { respond(reply, id, "error", "Unable to read Google credential. Try again."); }
                    }
                    @Override public void onError(GetCredentialException e) {
                        if (destroyed || loginSignal != signal) return;
                        loginSignal = null;
                        respond(reply, id, "error", "Google sign-in cancelled or unavailable. Check your Google account and Play services, then try again.");
                    }
                });
        } catch (Exception e) {
            loginSignal = null;
            respond(reply, id, "error", "Native sign-in could not start. Check app configuration.");
        }
    }

    private void exportData(String id, JavaScriptReplyProxy reply, String data) {
        if (pendingExport != null || data.isEmpty() || data.length() > 5_000_000) {
            respond(reply, id, "error", "Export unavailable or too large."); return;
        }
        try {
            new JSONObject(data);
            pendingExport = data;
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("application/json");
            intent.putExtra(Intent.EXTRA_TITLE, "posttracker-export.json");
            startActivityForResult(intent, EXPORT_REQUEST);
            respond(reply, id, "ok", "Choose where to save the file.");
        } catch (Exception e) {
            pendingExport = null;
            respond(reply, id, "error", "Unable to open file picker.");
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != EXPORT_REQUEST) return;
        String content = pendingExport;
        pendingExport = null;
        if (result != RESULT_OK || content == null || data == null || data.getData() == null) return;
        try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "w")) {
            if (out == null) throw new java.io.IOException();
            out.write(content.getBytes(StandardCharsets.UTF_8));
            Toast.makeText(this, "Export saved.", Toast.LENGTH_SHORT).show();
        } catch (Exception e) { Toast.makeText(this, "Export failed.", Toast.LENGTH_LONG).show(); }
    }

    @Override protected void onDestroy() {
        destroyed = true;
        if (loginSignal != null) loginSignal.cancel();
        pendingExport = null;
        if (web != null) { web.stopLoading(); ((FrameLayout)web.getParent()).removeView(web); web.destroy(); web = null; }
        super.onDestroy();
    }
}
