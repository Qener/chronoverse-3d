package pl.karlbyte.chronoverse;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Pełnoekranowe okno z aplikacją zapisaną w pliku APK. Niczego nie pobiera z internetu. */
public class MainActivity extends Activity {

    private static final String STRONA = "file:///android_asset/index.html";
    private WebView web;
    private long awaria;
    private Lektor lektor;
    private Czujnik czujnik;

    @Override
    protected void onCreate(Bundle stan) {
        super.onCreate(stan);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        lektor = new Lektor(this, id -> wykonaj("window.chronoGlosKoniec&&chronoGlosKoniec(" + id + ")"));
        czujnik = new Czujnik(this, (a, b) -> wykonaj("window.chronoZyro&&chronoZyro(" + a + "," + b + ")"));
        otworz();
        pelnyEkran();
    }

    private void wykonaj(String kod) {
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript(kod, null);
        });
    }

    private void otworz() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(4, 7, 14));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        WebSettings u = web.getSettings();
        u.setJavaScriptEnabled(true);
        u.setDomStorageEnabled(true);
        u.setMediaPlaybackRequiresUserGesture(false);
        // Powiększenie czcionki odczytuje sama strona (Most.pismo) i dopasowuje do niego układ.
        u.setTextZoom(100);
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i("CHRONO", m.messageLevel() + " " + m.message());
                return true;
            }
        });
        web.addJavascriptInterface(lektor, "ChronoGlos");
        web.addJavascriptInterface(new Most(this, czujnik), "ChronoSystem");
        web.setWebViewClient(new WebViewClient() {
            /** Odnośniki do źródeł otwiera przeglądarka, i tylko po dotknięciu. */
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (r.hasGesture() && "https".equals(r.getUrl().getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                    } catch (ActivityNotFoundException e) {
                        Log.i("CHRONO", "brak przeglądarki");
                    }
                }
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // Silnik grafiki padł: otwieramy widok od nowa, ale nie częściej niż raz na 20 sekund.
                long teraz = System.currentTimeMillis();
                boolean znowu = teraz - awaria < 20000;
                awaria = teraz;
                v.destroy();
                web = null;
                if (znowu) finish(); else otworz();
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(STRONA);
    }

    private void pelnyEkran() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean jest) {
        super.onWindowFocusChanged(jest);
        if (jest) pelnyEkran();
    }

    @Override
    public void onConfigurationChanged(Configuration k) {
        super.onConfigurationChanged(k);
        wykonaj("window.chronoPismo&&chronoPismo(" + k.fontScale + ")");
    }

    @Override
    protected void onPause() {
        lektor.stop();
        czujnik.wTle(true);
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        czujnik.wTle(false);
    }

    @Override
    protected void onDestroy() {
        lektor.zamknij();
        czujnik.zyro(false);
        if (web != null) web.destroy();
        web = null;
        super.onDestroy();
    }

    /** „Wstecz” najpierw zamyka otwarty panel, dopiero potem chowa aplikację. */
    @Override
    public void onBackPressed() {
        if (web == null) {
            finish();
            return;
        }
        web.evaluateJavascript("window.chronoWstecz ? window.chronoWstecz() : false", w -> {
            if (!"true".equals(w)) moveTaskToBack(true);
        });
    }
}
