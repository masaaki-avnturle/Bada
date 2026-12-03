/*
 * Main.java — BadaMostik が作る APK の土台 (WebView だけの画面)
 *
 * APK の中の assets/index.html (BadaMostik が作ったアプリ本体) を表示する。
 * どのアプリでもこのクラスは同じで、アプリごとに変わるのは AndroidManifest.xml (名前と ID) と assets/index.html だけ。
 * 通信の権限は持たない。アプリからの「共有」(書き出した JSON を、ほかのアプリに渡す) を橋渡しする。
 * マイク: アプリ本体がマイクを求めたとき (音声認識の型)、AndroidManifest.xml に RECORD_AUDIO があれば、利用者に許可を尋ねてから渡す。
 * ほかの型の APK は RECORD_AUDIO を持たないので、マイクは使えない。カメラなど、マイクのほかの求めは断る。
 */
package io.github.badamostik.shell;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private static final String MIC = "android.permission.RECORD_AUDIO", AUDIO = "android.webkit.resource.AUDIO_CAPTURE";
    private WebView web;
    private PermissionRequest pending;

    public class Bridge {
        @JavascriptInterface
        public void share(String title, String text) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_SUBJECT, title);
            i.putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(i, title));
        }
    }

    @Override
    public void onCreate(Bundle saved) {
        super.onCreate(saved);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(new Runnable() { public void run() { askMic(r); } });
            }
        });
        web.addJavascriptInterface(new Bridge(), "BadaShell");
        setContentView(web);
        if (saved != null) web.restoreState(saved); else web.loadUrl("file:///android_asset/index.html");
    }

    // 新しい Android (6.0 以上) の機能は、古い宣言の jar でも作れるよう、名前で呼び出す
    private boolean hasMic() {
        try {
            return ((Integer) getClass().getMethod("checkSelfPermission", String.class).invoke(this, MIC)).intValue() == 0;
        } catch (Throwable e) {
            return checkCallingOrSelfPermission(MIC) == 0;
        }
    }

    private void askMic(PermissionRequest r) {
        boolean audio = false;
        String[] want = r.getResources();
        for (int i = 0; i < want.length; i++) if (AUDIO.equals(want[i])) audio = true;
        if (!audio) { r.deny(); return; }
        if (hasMic()) { r.grant(new String[] { AUDIO }); return; }
        try {
            pending = r;
            getClass().getMethod("requestPermissions", String[].class, int.class).invoke(this, new Object[] { new String[] { MIC }, Integer.valueOf(1) });
        } catch (Throwable e) {
            pending = null;
            r.deny();
        }
    }

    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        PermissionRequest r = pending;
        pending = null;
        if (r == null) return;
        if (results.length > 0 && results[0] == 0) r.grant(new String[] { AUDIO }); else r.deny();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
