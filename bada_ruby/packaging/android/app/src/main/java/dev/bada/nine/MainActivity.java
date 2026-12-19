package dev.bada.nine;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.text.InputType;
import android.view.Menu;
import android.view.MenuItem;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;

/**
 * Bada 9W — Android front-end for the quantum-OS control panel.
 *
 * On launch it shows the Bada 9W desktop, managed by the w9wm window manager
 * (a 9wm-lineage virtual-screen WM with Windows-11 operation techniques:
 * centred taskbar + Start, snap layouts, virtual desktops), bundled offline in
 * the APK assets. JavaScript + DOM storage are enabled so w9wm runs and keeps
 * its window layout across launches.
 * "Connect to server" points the WebView at a live Bada::Web instance (run
 * `bada os web` on a PC/LAN, or in Termux) for full, interactive control of
 * the hardware panel, apps, Reviser and Akashic disk.
 */
public class MainActivity extends Activity {

    private static final String OFFLINE = "file:///android_asset/desktop.html";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient());
        setContentView(web);
        setTitle("Bada 9W · w9wm");
        web.loadUrl(OFFLINE);
    }

    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        menu.add(0, 1, 0, "Connect to server");
        menu.add(0, 2, 0, "Offline dashboard");
        menu.add(0, 3, 0, "Reload");
        return true;
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        switch (item.getItemId()) {
            case 1:
                promptConnect();
                return true;
            case 2:
                web.loadUrl(OFFLINE);
                return true;
            case 3:
                web.reload();
                return true;
            default:
                return super.onOptionsItemSelected(item);
        }
    }

    private void promptConnect() {
        final EditText input = new EditText(this);
        input.setInputType(InputType.TYPE_TEXT_VARIATION_URI);
        input.setHint("192.168.1.10:9000");
        input.setText("http://");
        new AlertDialog.Builder(this)
                .setTitle("Connect to a live Bada 9W server")
                .setMessage("Run `bada os web` on your PC and enter its address (host:port).")
                .setView(input)
                .setPositiveButton("Connect", (dialog, which) -> {
                    String url = input.getText().toString().trim();
                    if (!url.startsWith("http")) {
                        url = "http://" + url;
                    }
                    web.loadUrl(url);
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
