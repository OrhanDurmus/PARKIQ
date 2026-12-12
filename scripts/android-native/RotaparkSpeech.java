package tr.com.rotapark.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Comparator;
import java.util.Locale;
import java.util.UUID;

@CapacitorPlugin(name = "RotaparkSpeech")
public final class RotaparkSpeech extends Plugin {
    private static final String TAG = "RotaparkDevice";
    private final Handler main = new Handler(Looper.getMainLooper());
    private final AudioManager.OnAudioFocusChangeListener focus = change -> {
        if (change < 0) {
            main.post(() -> finish("native_focus_lost"));
        }
    };
    private TextToSpeech engine;
    private AudioManager audio;
    private boolean initialized;
    private boolean hasFocus;
    private PluginCall pending;
    private String utteranceId;
    private boolean utteranceStarted;
    private final Runnable startDeadline = () -> finish("native_start_timeout");

    @PluginMethod
    public void speak(PluginCall call) {
        String phrase = call.getString("text", "").trim();
        if (phrase.isEmpty() || phrase.length() > 200) {
            call.reject("native_invalid_text");
            return;
        }
        main.post(() -> {
            finish("native_replaced");
            pending = call;
            main.postDelayed(startDeadline, 2500);
            if (engine == null) {
                engine = new TextToSpeech(getContext(), result -> main.post(() -> initialize(result)));
            } else if (initialized) {
                play();
            }
        });
    }

    private void initialize(int result) {
        if (engine == null) return;
        if (result != TextToSpeech.SUCCESS) {
            finish("native_engine_unavailable");
            engine.shutdown();
            engine = null;
            return;
        }
        initialized = true;
        engine.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) {
                main.post(() -> {
                    if (!id.equals(utteranceId)) return;
                    utteranceStarted = true;
                    main.removeCallbacks(startDeadline);
                    Log.i(TAG, "native_turkish_tts_started");
                });
            }
            @Override public void onDone(String id) { complete(id, null); }
            @Override public void onError(String id) { complete(id, "native_engine_error"); }
            @Override public void onStop(String id, boolean interrupted) { complete(id, "native_interrupted"); }
        });
        if (pending != null) play();
    }

    private void play() {
        var voices = engine.getVoices();
        Voice voice = voices == null ? null : voices.stream()
                .filter(item -> "tr".equals(item.getLocale().getLanguage()) && !item.isNetworkConnectionRequired())
                .sorted(Comparator.comparing(Voice::getName)).findFirst().orElse(null);
        if (voice == null || engine.setVoice(voice) != TextToSpeech.SUCCESS) {
            finish("native_turkish_voice_unavailable");
            return;
        }
        audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio == null || audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            finish("native_focus_denied");
            return;
        }
        hasFocus = true;
        utteranceId = UUID.randomUUID().toString();
        if (engine.speak(pending.getString("text").trim(), TextToSpeech.QUEUE_FLUSH, null, utteranceId)
                != TextToSpeech.SUCCESS) finish("native_engine_error");
    }

    private void complete(String id, String error) {
        main.post(() -> {
            if (id.equals(utteranceId)) finish(error);
        });
    }

    private void finish(String error) {
        main.removeCallbacks(startDeadline);
        PluginCall call = pending;
        pending = null;
        boolean playing = utteranceId != null;
        utteranceId = null;
        if (utteranceStarted && "native_engine_error".equals(error)) error = "native_interrupted";
        utteranceStarted = false;
        if (playing && error != null && engine != null) engine.stop();
        if (hasFocus) audio.abandonAudioFocus(focus);
        hasFocus = false;
        if (call == null) return;
        if (error == null) call.resolve();
        else {
            Log.i(TAG, error);
            call.reject(error);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        main.post(() -> {
            finish("native_cancelled");
            call.resolve();
        });
    }

    @Override protected void handleOnPause() {
        main.post(() -> finish("native_cancelled"));
    }

    @Override protected void handleOnDestroy() {
        main.post(() -> {
            finish("native_cancelled");
            if (engine != null) engine.shutdown();
            engine = null;
            initialized = false;
        });
    }
}
