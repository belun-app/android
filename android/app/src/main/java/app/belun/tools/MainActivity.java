package app.belun.tools;

import android.content.res.Configuration;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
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

    /** The longest the splash stays if the web layer never says that it has drawn. */
    private static final long SPLASH_CAP_MS = 3000;
    /** The longest endSplash(Runnable) waits for the splash view before it runs its callback anyway. */
    private static final long GONE_CAP_MS = 600;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable splashCap = this::endSplash;
    private SplashScreenViewProvider splashView;
    private boolean splashDone;
    /** The splash view has been taken off the screen. */
    private boolean splashGone;
    /** What runs once the splash is off the screen (the web layer's ready() calls). */
    private final ArrayList<Runnable> whenGone = new ArrayList<>();
    private final Runnable flushGone = this::flushGone;
    /** The app's theme as the web layer last said it ("light", "dark" or "system"). */
    private String webTheme = "system";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // The splash is the first frame of the launch story (res/drawable/splash_mark.xml), and the
        // web layer starts with the same picture in the same place (index.html), so the swap
        // cannot be seen. The splash view is handed over to the app instead of being dismissed
        // with the first frame: the WebView draws underneath it (so its frames and
        // requestAnimationFrame run), and the view is removed without animation when the web
        // layer calls BelunShell.ready(), or after SPLASH_CAP_MS (3 s) so a broken web layer never
        // leaves the user on the splash.
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        registerPlugin(BelunShellPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        splash.setOnExitAnimationListener(view -> {
            if (splashDone) {
                removeSplash(view);
            } else {
                splashView = view;
            }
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

    /** Removes the splash at once (no fade, no icon slide). Main thread; safe to call twice. */
    void endSplash() {
        splashDone = true;
        handler.removeCallbacks(splashCap);
        if (splashView != null) {
            removeSplash(splashView);
            splashView = null;
        }
    }

    /**
     * Removes the splash and runs `then` once it is off the screen: at once if it is gone, or
     * when the splash library hands its view over (it may not have done so yet), at most
     * GONE_CAP_MS later so the web layer never waits for a view that does not come. The launch
     * story starts from this moment, so it plays where the user can see it. Main thread.
     */
    void endSplash(Runnable then) {
        endSplash();
        if (splashGone) {
            then.run();
            return;
        }
        whenGone.add(then);
        handler.removeCallbacks(flushGone);
        handler.postDelayed(flushGone, GONE_CAP_MS);
    }

    private void flushGone() {
        handler.removeCallbacks(flushGone);
        ArrayList<Runnable> due = new ArrayList<>(whenGone);
        whenGone.clear();
        for (Runnable r : due) {
            r.run();
        }
    }

    /**
     * Takes the splash view away and puts the system bars back. Below API 33,
     * core-splashscreen's remove() re-applies the window theme's bar appearance over what
     * EdgeToEdge and SystemBars set, so the bar icons could end up white on a light app (or the
     * other way round) until the next theme change. Main thread.
     */
    private void removeSplash(SplashScreenViewProvider view) {
        view.remove();
        EdgeToEdge.enable(this);
        applyBars();
        splashGone = true;
        flushGone();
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

    /**
     * How far the middle of the WebView is below the middle of the splash, in dp (CSS px): 0 when
     * the app is edge to edge, half the difference of the top and bottom padding when Capacitor
     * pads the window instead (old WebViews). Main thread.
     */
    double webOffset() {
        Bridge bridge = getBridge();
        WebView web = bridge != null ? bridge.getWebView() : null;
        if (web == null) return 0;
        View splash = splashView != null ? splashView.getView() : getWindow().getDecorView();
        int[] webAt = new int[2];
        int[] splashAt = new int[2];
        web.getLocationInWindow(webAt);
        splash.getLocationInWindow(splashAt);
        double dy = (webAt[1] + web.getHeight() / 2.0) - (splashAt[1] + splash.getHeight() / 2.0);
        return dy / getResources().getDisplayMetrics().density;
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(splashCap);
        handler.removeCallbacks(flushGone);
        super.onDestroy();
    }
}
