package app.belun.tools;

import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.animation.PathInterpolator;
import android.webkit.WebView;
import java.util.ArrayList;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.ContextCompat;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** The longest the splash waits for the web layer to say that Home is drawn. */
    private static final long SPLASH_CAP_MS = 3000;
    /** How long the finished wordmark stays once the icon's animation is over. */
    private static final long HOLD_MS = 200;
    /** The splash's fade out, background and icon together (docs/design.md, section 7). */
    private static final long EXIT_MS = 200;
    /**
     * The longest the exit waits for the icon's animation (950 ms) to reach its end and for the
     * hold after it.
     */
    private static final long STORY_WAIT_CAP_MS = 1000 + HOLD_MS;
    /**
     * The longest a ready() call waits for the splash view before it is answered anyway. The
     * view normally arrives with the first frame, before ready(); if it has not come by then,
     * there is most likely no splash on this start, and Home should not wait unseen.
     */
    private static final long ANSWER_CAP_MS = 100;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable splashCap = this::webDrawn;
    private final Runnable flushAnswers = this::flushAnswers;
    /** The splash view, once the splash library has handed it over. */
    private SplashScreenViewProvider splashView;
    /** The web layer has drawn Home, or the cap has passed: the splash may go. */
    private boolean webDrawn;
    /** A tap on the splash: it goes as soon as Home is drawn, without the rest of the animation. */
    private boolean skipped;
    /** The splash is leaving: waiting for the end of its animation and the hold, fading out, or gone. */
    private boolean leaving;
    /** The splash has started to fade out (or is gone). */
    private boolean fading;
    /** The fade out, while it waits for the end of the animation and the hold. */
    private Runnable pendingFade;
    /** The web layer's ready() calls, answered when the splash starts to fade out. */
    private final ArrayList<Runnable> answers = new ArrayList<>();
    /** The app's theme as the web layer last said it ("light", "dark" or "system"). */
    private String webTheme = "system";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // The splash plays the launch natively (res/drawable-v31/splash_mark.xml, Android 12 and
        // later: the sack becomes the "b", the "b" the first letter of "belun Tools"; the finished
        // wordmark still on Android 8 to 11). Its view is handed over to the app instead of being
        // dismissed with the first frame: the WebView draws underneath it (so its frames and
        // requestAnimationFrame run; setKeepOnScreenCondition would stop the app from drawing at
        // all), and the splash leaves when the web layer calls BelunShell.ready() after Home is
        // drawn, or after SPLASH_CAP_MS (3 s) so a broken web layer never leaves the user on the
        // splash. It lets the animation reach the wordmark, holds it HOLD_MS, then fades out in
        // EXIT_MS. A tap on the splash skips the rest of the animation and the hold.
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        registerPlugin(BelunShellPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        splash.setOnExitAnimationListener(view -> {
            splashView = view;
            // a clickable splash also keeps every touch from falling through to Home underneath
            view.getView().setOnClickListener(v -> skip());
            if (webDrawn) leave();
        });
        handler.postDelayed(splashCap, SPLASH_CAP_MS);

        // If the splash leaves before the page has drawn, the user sees the app's background, not
        // a white WebView (the window background is set in AppTheme.NoActionBar).
        Bridge bridge = getBridge();
        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().setBackgroundColor(ContextCompat.getColor(this, R.color.belun_bg));
        }

        // When the screen test hides the status and navigation bars (SystemBars.hide()), a swipe
        // from the edge shows them for a moment over the colours and they hide again by
        // themselves: the test stays full-screen, and Back still works as usual.
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView())
            .setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);

        // The back button and the back gesture walk the WebView history (the app's screens are
        // history entries, see src/lib/router.ts) and close the app on the first screen.
        // Capacitor leaves this to the @capacitor/app plugin, which the app does not ship.
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    Bridge bridge = getBridge();
                    WebView webView = bridge != null ? bridge.getWebView() : null;
                    if (webView != null && webView.canGoBack()) {
                        webView.goBack();
                    } else {
                        finish();
                    }
                }
            }
        );
    }

    /** Home is drawn (or the cap has passed): the splash may leave. Main thread; safe to call twice. */
    private void webDrawn() {
        webDrawn = true;
        handler.removeCallbacks(splashCap);
        if (splashView != null) leave();
    }

    /**
     * The web layer's ready(): Home is drawn. `answer` runs when the splash starts to fade out, so
     * Home's intro (title, tagline, first cards) plays as the splash fades; at once if it is
     * fading or gone, and at most ANSWER_CAP_MS later if the splash library has not handed its
     * view over yet. Main thread.
     */
    void webReady(Runnable answer) {
        if (fading) {
            answer.run();
            return;
        }
        answers.add(answer);
        webDrawn();
        if (!leaving && splashView == null) {
            handler.removeCallbacks(flushAnswers);
            handler.postDelayed(flushAnswers, ANSWER_CAP_MS);
        }
    }

    private void flushAnswers() {
        handler.removeCallbacks(flushAnswers);
        ArrayList<Runnable> due = new ArrayList<>(answers);
        answers.clear();
        for (Runnable r : due) {
            r.run();
        }
    }

    /**
     * Starts the exit once: waits for the icon's animation to reach the wordmark (Android 12 and
     * later say when it started) and holds it HOLD_MS, at most STORY_WAIT_CAP_MS in all, then
     * fades the splash out. No wait after a tap, or when the phone's animations are off (the icon
     * then shows the wordmark at once, and the fade is instant too). Main thread.
     */
    private void leave() {
        if (leaving || splashView == null) return;
        leaving = true;
        SplashScreenViewProvider view = splashView;
        long wait = 0;
        long start = view.getIconAnimationStartMillis();
        if (start > 0 && !skipped && ValueAnimator.areAnimatorsEnabled()) {
            long end = start + view.getIconAnimationDurationMillis() + HOLD_MS;
            wait = Math.max(0, Math.min(STORY_WAIT_CAP_MS, end - System.currentTimeMillis()));
        }
        pendingFade = () -> fadeOut(view);
        handler.postDelayed(pendingFade, wait);
    }

    /** A tap on the splash: no more waiting for the animation; Home still has to be drawn. Main thread. */
    private void skip() {
        skipped = true;
        if (leaving && !fading && pendingFade != null) {
            handler.removeCallbacks(pendingFade);
            pendingFade.run();
        }
    }

    private void fadeOut(SplashScreenViewProvider view) {
        if (fading) return;
        fading = true;
        pendingFade = null;
        View splash = view.getView();
        View iconView = null;
        try {
            iconView = view.getIconView();
        } catch (RuntimeException e) {
            // no icon view on this version: the whole splash fades
        }
        // Home's intro starts now, under the fading splash (src/lib/intro.ts)
        flushAnswers();
        PathInterpolator ease = new PathInterpolator(0.2f, 0.7f, 0.2f, 1f);
        // Android 12 and later draw the animated icon on a SurfaceView of its own, which the
        // parent's alpha does not reach, and ViewPropertyAnimator does not call setAlpha() on
        // it: an ObjectAnimator on View.ALPHA does, and SurfaceView passes that to its surface.
        // Below Android 12 the icon is a plain ImageView inside the splash view, so fading the
        // parent is enough.
        if (iconView != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            ObjectAnimator iconFade = ObjectAnimator.ofFloat(iconView, View.ALPHA, 0f);
            iconFade.setDuration(EXIT_MS);
            iconFade.setInterpolator(ease);
            iconFade.start();
        }
        splash.animate()
            .alpha(0f)
            .setDuration(EXIT_MS)
            .setInterpolator(ease)
            .withEndAction(() -> removeSplash(view))
            .start();
    }

    /**
     * Takes the splash view away and puts the system bars back. Below API 33,
     * core-splashscreen's remove() re-applies the window theme's bar appearance over what
     * EdgeToEdge and SystemBars set, so the bar icons could end up white on a light app (or the
     * other way round) until the next theme change. Main thread.
     */
    private void removeSplash(SplashScreenViewProvider view) {
        view.remove();
        splashView = null;
        EdgeToEdge.enable(this);
        applyBars();
        flushAnswers();
    }

    /** Remembers the app's theme from the web layer ("light", "dark", "system"). Main thread. */
    void setWebTheme(String theme) {
        if ("light".equals(theme) || "dark".equals(theme) || "system".equals(theme)) {
            webTheme = theme;
        }
    }

    /**
     * Dark icons on the status and navigation bars in the light theme, light icons in the dark
     * one, the same rule as SystemBars.setStyle in src/lib/theme.ts. "system" follows the phone's
     * night mode, as the DayNight window theme does. Main thread.
     */
    private void applyBars() {
        boolean dark;
        if ("dark".equals(webTheme)) {
            dark = true;
        } else if ("light".equals(webTheme)) {
            dark = false;
        } else {
            int night = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            dark = night == Configuration.UI_MODE_NIGHT_YES;
        }
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(!dark);
        bars.setAppearanceLightNavigationBars(!dark);
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
