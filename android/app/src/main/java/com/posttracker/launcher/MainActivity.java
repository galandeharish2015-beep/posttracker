package com.posttracker.launcher;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;
import androidx.browser.customtabs.CustomTabsIntent;
public class MainActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Uri address = Uri.parse(getString(R.string.app_url));
        try {
            new CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(this, address);
        } catch (RuntimeException e) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, address)); }
            catch (RuntimeException ex) { Toast.makeText(this, "Install an HTTPS-capable browser to open PostTracker.", Toast.LENGTH_LONG).show(); }
        }
        finish();
    }
}
