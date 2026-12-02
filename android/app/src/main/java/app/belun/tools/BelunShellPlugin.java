package app.belun.tools;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The web layer's line to MainActivity (src/lib/shell.ts): the launch story asks where the
 * WebView sits relative to the splash, and says when its first frame is on screen, so the
 * native splash can go.
 */
@CapacitorPlugin(name = "BelunShell")
public class BelunShellPlugin extends Plugin {

    /**
     * The first frame is on screen: the splash goes. `theme` ("light", "dark" or "system") is the
     * app's theme, so the bars put back after the splash match it from the first frame. Resolves
     * once the splash is off the screen (MainActivity.endSplash(Runnable)), so the launch story
     * starts where the user sees it.
     */
    @PluginMethod
    public void ready(PluginCall call) {
        String theme = call.getString("theme", "system");
        getActivity().runOnUiThread(() -> {
            if (getActivity() instanceof MainActivity) {
                MainActivity activity = (MainActivity) getActivity();
                activity.setWebTheme(theme);
                activity.endSplash(call::resolve);
            } else {
                call.resolve();
            }
        });
    }

    @PluginMethod
    public void layout(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            JSObject out = new JSObject();
            out.put("dy", getActivity() instanceof MainActivity ? ((MainActivity) getActivity()).webOffset() : 0.0);
            call.resolve(out);
        });
    }
}
