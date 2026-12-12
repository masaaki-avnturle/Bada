package com.bada.files;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Log;
import android.view.Gravity;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;

/**
 * Bada Files for Android.  The Python host and the Bada VM run inside the app
 * (Chaquopy) and serve the interface on 127.0.0.1; this Activity shows it in a
 * WebView.  The drive lives in the app's private storage; files come in
 * through the system file picker (upload) and go out to Download/BadaFiles.
 */
public class MainActivity extends Activity {
    private static final String TAG = "BadaFiles";
    private static final int PICK = 1;
    private WebView web;
    private TextView splash;
    private ValueCallback<Uri[]> chooser;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        splash = new TextView(this);
        splash.setGravity(Gravity.CENTER);
        splash.setTextSize(16);
        splash.setPadding(48, 48, 48, 48);
        splash.setText("Bada Files を起動しています…");
        setContentView(splash);

        // a roomy stack: the Bada compiler is recursive
        new Thread(null, () -> {
            try {
                if (!Python.isStarted()) {
                    Python.start(new AndroidPlatform(getApplicationContext()));
                }
                File root = new File(getFilesDir(), "BadaFiles");
                File lib = new File(getFilesDir(), "badalib");
                final int port = Python.getInstance()
                        .getModule("badafiles_android")
                        .callAttr("start", root.getAbsolutePath(),
                                lib.getAbsolutePath())
                        .toInt();
                Log.i(TAG, "server started on port " + port);
                runOnUiThread(() -> show(port));
            } catch (Throwable t) {
                Log.e(TAG, "start failed", t);
                final String msg = String.valueOf(t);
                runOnUiThread(() -> splash.setText(
                        "Bada Files を起動できませんでした。\n\n" + msg));
            }
        }, "badafiles-start", 8L * 1024 * 1024).start();
    }

    private void show(int port) {
        if (isFinishing()) {
            return;
        }
        final String home = "http://127.0.0.1:" + port + "/";
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setBuiltInZoomControls(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v,
                                                    WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("127.0.0.1".equals(u.getHost())
                        || "localhost".equals(u.getHost())) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception e) {
                    toast("このリンクを開けるアプリがありません");
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb,
                                             FileChooserParams p) {
                if (chooser != null) {
                    chooser.onReceiveValue(null);
                }
                chooser = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                try {
                    startActivityForResult(
                            Intent.createChooser(i, "ファイルを選択"), PICK);
                } catch (Exception e) {
                    chooser = null;
                    cb.onReceiveValue(null);
                    toast("ファイルを選択できるアプリがありません");
                }
                return true;
            }
        });

        web.setDownloadListener((url, ua, disposition, mime, length) ->
                new Thread(() -> save(url)).start());

        setContentView(web);
        web.loadUrl(home);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK || chooser == null) {
            return;
        }
        Uri[] uris = null;
        if (result == RESULT_OK && data != null) {
            ClipData clip = data.getClipData();
            if (clip != null && clip.getItemCount() > 0) {
                uris = new Uri[clip.getItemCount()];
                for (int i = 0; i < uris.length; i++) {
                    uris[i] = clip.getItemAt(i).getUri();
                }
            } else if (data.getData() != null) {
                uris = new Uri[]{data.getData()};
            }
        }
        chooser.onReceiveValue(uris);
        chooser = null;
    }

    /** The file name the server sent (RFC 5987 form first). */
    private static String fileName(String disposition, String url) {
        try {
            if (disposition != null) {
                int i = disposition.indexOf("filename*=UTF-8''");
                if (i >= 0) {
                    String v = disposition.substring(i + 17);
                    int end = v.indexOf(';');
                    if (end >= 0) {
                        v = v.substring(0, end);
                    }
                    return URLDecoder.decode(v.trim().replace("+", "%2B"),
                            "UTF-8");
                }
                i = disposition.indexOf("filename=\"");
                if (i >= 0) {
                    String v = disposition.substring(i + 10);
                    int end = v.indexOf('"');
                    if (end > 0) {
                        return v.substring(0, end);
                    }
                }
            }
        } catch (Exception ignored) {
            // fall through to the URL
        }
        String last = Uri.parse(url).getLastPathSegment();
        return last == null || last.isEmpty() ? "download" : last;
    }

    /** Fetch a download from the in-app server and store it for the user. */
    private void save(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            String cookie = CookieManager.getInstance().getCookie(url);
            if (cookie != null) {
                c.setRequestProperty("Cookie", cookie);
            }
            if (c.getResponseCode() != 200) {
                throw new java.io.IOException("HTTP " + c.getResponseCode());
            }
            String name = fileName(c.getHeaderField("Content-Disposition"), url)
                    .replace('/', '_').replace('\\', '_');
            String mime = c.getContentType();
            if (mime == null) {
                mime = "application/octet-stream";
            }
            int semi = mime.indexOf(';');
            if (semi >= 0) {
                mime = mime.substring(0, semi).trim();
            }
            OutputStream out;
            String where;
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                v.put(MediaStore.Downloads.MIME_TYPE, mime);
                v.put(MediaStore.Downloads.RELATIVE_PATH,
                        Environment.DIRECTORY_DOWNLOADS + "/BadaFiles");
                Uri dst = getContentResolver().insert(
                        MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (dst == null) {
                    throw new java.io.IOException("no download location");
                }
                out = getContentResolver().openOutputStream(dst);
                where = "Download/BadaFiles";
            } else {
                File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (dir == null) {
                    throw new java.io.IOException("no external storage");
                }
                out = new FileOutputStream(new File(dir, name));
                where = dir.getAbsolutePath();
            }
            if (out == null) {
                throw new java.io.IOException("cannot write the download");
            }
            try (InputStream in = c.getInputStream(); OutputStream o = out) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) {
                    o.write(buf, 0, n);
                }
            }
            toast(name + " を " + where + " に保存しました");
        } catch (Exception e) {
            toast("保存できませんでした: " + e.getMessage());
        } finally {
            if (c != null) {
                c.disconnect();
            }
        }
    }

    private void toast(String text) {
        runOnUiThread(() ->
                Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
