package app.belun.tools;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The web layer's line to MainActivity (src/lib/shell.ts): Home is drawn, the native splash can
 * go.
 */
@CapacitorPlugin(name = "BelunShell")
public class BelunShellPlugin extends Plugin {

    /**
     * Home is drawn: the splash lets its story finish and fades out. `theme` ("light", "dark" or
     * "system") is the app's theme, so the bars put back after the splash match it from the first
     * frame. Resolves when the splash starts to leave (MainActivity.webReady), with where its
     * icon is, so the web layer's launch plays from the same "b" as the splash fades out.
     */
    @PluginMethod
    public void ready(PluginCall call) {
        String theme = call.getString("theme", "system");
        getActivity().runOnUiThread(() -> {
            if (getActivity() instanceof MainActivity) {
                MainActivity activity = (MainActivity) getActivity();
                activity.setWebTheme(theme);
                activity.webReady(call::resolve);
            } else {
                JSObject handover = new JSObject();
                handover.put("splash", false);
                call.resolve(handover);
            }
        });
    }
}
