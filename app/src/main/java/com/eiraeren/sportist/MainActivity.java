package com.eiraeren.sportist;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {

    private WebView web;
    private ValueCallback<Uri[]> dosyaCb;
    private static final int DOSYA_SEC = 11;
    private Saglik saglik;
    private boolean gizlilikGoster = false;

    public void js(String kod) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(kod, null); });
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        saglik = new Saglik(this);
        gizlilikGoster = "androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE".equals(getIntent().getAction())
                || "android.intent.action.VIEW_PERMISSION_USAGE".equals(getIntent().getAction());
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor(gece() ? "#1F1E1D" : "#FAF9F5"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        web.addJavascriptInterface(new Kopru(), "Android");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("file".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                if (gizlilikGoster) { gizlilikGoster = false; v.evaluateJavascript("window.gizlilik && window.gizlilik()", null); }
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (dosyaCb != null) dosyaCb.onReceiveValue(null);
                dosyaCb = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(Intent.createChooser(i, "Yedek dosyasını seç"), DOSYA_SEC);
                } catch (Exception e) {
                    dosyaCb = null;
                    return false;
                }
                return true;
            }
        });

        if (b != null) web.restoreState(b);
        else web.loadUrl("file:///android_asset/www/index.html");
    }

    private boolean gece() {
        int m = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return m == Configuration.UI_MODE_NIGHT_YES;
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == Saglik.IZIN_ISTEK) { saglik.izinSonuc(res, data); return; }
        if (req == DOSYA_SEC && dosyaCb != null) {
            Uri[] r = null;
            if (res == RESULT_OK && data != null && data.getData() != null) r = new Uri[]{data.getData()};
            dosyaCb.onReceiveValue(r);
            dosyaCb = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        web.evaluateJavascript("window.temaYenile && window.temaYenile()", null);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.appBack ? window.appBack() : false", v -> {
            if (!"true".equals(v)) finish();
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.uygulamaDondu && window.uygulamaDondu()", null);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if ("androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE".equals(i.getAction())) js("window.gizlilik && window.gizlilik()");
    }

    class Kopru {
        @JavascriptInterface
        public String saglikDurum() { try { return saglik.durum(); } catch (Throwable t) { return "yok"; } }

        @JavascriptInterface
        public void saglikBagla() { runOnUiThread(() -> saglik.izinIste()); }

        @JavascriptInterface
        public void saglikOku(int gun) { runOnUiThread(() -> saglik.oku(gun)); }

        @JavascriptInterface
        public void saglikSaatlik(String tarih) { runOnUiThread(() -> saglik.saatlik(tarih)); }

        @JavascriptInterface
        public void saglikAyarlar() { runOnUiThread(() -> saglik.ayarlariAc()); }

        @JavascriptInterface
        public boolean isNight() { return gece(); }

        @JavascriptInterface
        public String saveFile(String ad, String icerik) {
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, ad);
                    v.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return "hata";
                    OutputStream os = getContentResolver().openOutputStream(u);
                    os.write(icerik.getBytes(StandardCharsets.UTF_8));
                    os.close();
                    return "ok";
                } else {
                    shareText(icerik);
                    return "paylasildi";
                }
            } catch (Exception e) {
                return "hata";
            }
        }

        @JavascriptInterface
        public void shareText(String t) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, t);
                startActivity(Intent.createChooser(i, "Paylaş"));
            });
        }

        @JavascriptInterface
        public void setReminder(boolean acik, int saat, int dakika) {
            ReminderReceiver.kur(MainActivity.this, acik, saat, dakika);
            if (acik && Build.VERSION.SDK_INT >= 33 &&
                    checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 5));
            }
        }

        @JavascriptInterface
        public void setLastWorkout(String tarih) {
            getSharedPreferences("ayar", MODE_PRIVATE).edit().putString("son", tarih).apply();
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v != null) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
        }

        @JavascriptInterface
        public void keepScreenOn(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @SuppressWarnings("deprecation")
        @JavascriptInterface
        public void setBars(String renk, boolean acikTema) {
            runOnUiThread(() -> {
                try {
                    int c = Color.parseColor(renk);
                    getWindow().setStatusBarColor(c);
                    getWindow().setNavigationBarColor(c);
                    web.setBackgroundColor(c);
                    View d = getWindow().getDecorView();
                    int f = d.getSystemUiVisibility();
                    if (acikTema) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    else f &= ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                    d.setSystemUiVisibility(f);
                } catch (Exception ignored) {}
            });
        }
    }
}
