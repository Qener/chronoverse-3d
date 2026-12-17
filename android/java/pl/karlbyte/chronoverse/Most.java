package pl.karlbyte.chronoverse;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.os.Build;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;

/** Drobne informacje z systemu dla strony. Nie udostępnia plików, sieci ani danych użytkownika. */
final class Most {

    private final Activity okno;
    private final Czujnik czujnik;

    Most(Activity okno, Czujnik czujnik) {
        this.okno = okno;
        this.czujnik = czujnik;
    }

    @JavascriptInterface
    public float pismo() {
        return okno.getResources().getConfiguration().fontScale;
    }

    @JavascriptInterface
    public boolean zyroJest() {
        return czujnik.jest();
    }

    @JavascriptInterface
    public void zyro(boolean tak) {
        czujnik.zyro(tak);
    }

    @JavascriptInterface
    public String urzadzenie() {
        return Build.MANUFACTURER + " " + Build.MODEL + ", Android " + Build.VERSION.RELEASE;
    }

    /** Otwiera instalację głosów systemowego lektora. */
    @JavascriptInterface
    public void glosy() {
        okno.runOnUiThread(() -> {
            for (String a : new String[] {TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA, "com.android.settings.TTS_SETTINGS"}) {
                try {
                    okno.startActivity(new Intent(a));
                    return;
                } catch (ActivityNotFoundException | SecurityException e) {
                    // próbujemy następnego ekranu
                }
            }
        });
    }
}
