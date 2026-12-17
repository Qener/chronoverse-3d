package pl.karlbyte.chronoverse;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;

/** Obrót telefonu dla Eksploracji. Nasłuch działa tylko po włączeniu i tylko na pierwszym planie. */
final class Czujnik implements SensorEventListener {

    interface Odbior {
        void obrot(float bok, float gora);
    }

    private final SensorManager sm;
    private final Sensor sensor;
    private final Odbior odbior;
    private final Handler glowny = new Handler(Looper.getMainLooper());
    private final float[] m = new float[9];
    private boolean wlaczony;
    private boolean tlo = true;
    private boolean slucha;
    private long ost;

    Czujnik(Context c, Odbior odbior) {
        this.odbior = odbior;
        sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        sensor = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_GAME_ROTATION_VECTOR);
    }

    boolean jest() {
        return sensor != null;
    }

    void zyro(boolean tak) {
        glowny.post(() -> {
            wlaczony = tak;
            odswiez();
        });
    }

    void wTle(boolean tak) {
        tlo = tak;
        odswiez();
    }

    private void odswiez() {
        boolean chce = wlaczony && !tlo && sensor != null;
        if (chce == slucha) return;
        slucha = chce;
        if (chce) sm.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME, glowny);
        else sm.unregisterListener(this);
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        if (e.timestamp - ost < 30_000_000L) return;
        ost = e.timestamp;
        SensorManager.getRotationMatrixFromVector(m, e.values);
        // Kierunek, w który patrzy tył telefonu. Nie zależy od obrotu ekranu.
        float bok = (float) -Math.atan2(-m[2], -m[5]);
        float gora = (float) Math.asin(Math.max(-1f, Math.min(1f, -m[8])));
        if (Float.isFinite(bok) && Float.isFinite(gora)) odbior.obrot(bok, gora);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int i) {
        // niepotrzebne
    }
}
