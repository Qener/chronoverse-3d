package pl.karlbyte.chronoverse;

import android.content.Context;
import android.media.AudioAttributes;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import java.util.Locale;
import java.util.Set;

/** Polski lektor. Używa wyłącznie głosu zapisanego w telefonie, który nie wymaga sieci. */
final class Lektor {

    interface Koniec {
        void koniec(String id);
    }

    private final TextToSpeech tts;
    private volatile String stan = "czeka";

    Lektor(Context c, Koniec koniec) {
        tts = new TextToSpeech(c.getApplicationContext(), this::gotowy);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String id) {
                // nic
            }

            @Override
            public void onDone(String id) {
                koniec.koniec(numer(id));
            }

            @Override
            public void onError(String id) {
                koniec.koniec(numer(id));
            }
        });
    }

    private static String numer(String id) {
        return id != null && id.matches("[0-9]{1,9}") ? id : "0";
    }

    private void gotowy(int wynik) {
        stan = "brak";
        if (wynik != TextToSpeech.SUCCESS || tts == null) return;
        try {
            Set<Voice> glosy = tts.getVoices();
            Voice naj = null;
            if (glosy != null) {
                for (Voice g : glosy) {
                    boolean pl = "pl".equals(new Locale(g.getLocale().getLanguage()).getLanguage())
                        || "pol".equals(g.getLocale().getLanguage());
                    boolean brak = g.getFeatures() != null
                        && g.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED);
                    if (pl && !brak && !g.isNetworkConnectionRequired()
                        && (naj == null || g.getQuality() > naj.getQuality())) {
                        naj = g;
                    }
                }
            }
            if (naj != null && tts.setVoice(naj) == TextToSpeech.SUCCESS) {
                tts.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                stan = "jest";
            }
        } catch (RuntimeException e) {
            stan = "brak";
        }
    }

    @JavascriptInterface
    public String stan() {
        return stan;
    }

    @JavascriptInterface
    public void mow(String id, String tekst, float tempo) {
        if (!"jest".equals(stan) || tekst == null) return;
        tts.setSpeechRate(Math.max(0.5f, Math.min(2f, tempo)));
        tts.speak(tekst, TextToSpeech.QUEUE_FLUSH, null, numer(id));
    }

    @JavascriptInterface
    public void stop() {
        tts.stop();
    }

    void zamknij() {
        tts.stop();
        tts.shutdown();
    }
}
