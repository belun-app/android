package app.belun.tools;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebView;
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
    private static final long SPLASH_CAP_MS = 2000;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable splashCap = this::endSplash;
    private SplashScreenViewProvider splashView;
    private boolean splashDone;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // The splash is the first frame of the launch story (res/drawable/splash_mark.xml), and the
        // web layer starts with the same picture in the same place (index.html), so the swap
        // cannot be seen. The splash view is handed over to the app instead of being dismissed
        // with the first frame: the WebView draws underneath it (so its frames and
        // requestAnimationFrame run), and the view is removed without animation when the web
        // layer calls BelunShell.ready(), or after SPLASH_CAP_MS so a broken web layer never
        // leaves the user on the splash.
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        registerPlugin(BelunShellPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        splash.setOnExitAnimationListener(view -> {
            if (splashDone) {
                view.remove();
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
            splashView.remove();
            splashView = null;
        }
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
        super.onDestroy();
    }
}
