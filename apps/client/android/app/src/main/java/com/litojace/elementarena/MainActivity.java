package com.litojace.elementarena;

import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

/**
 * The Android app's one screen (docs/android-app.md): the game full screen,
 * as on iPhone.
 *
 * - Full screen: the status and navigation bars hide, and a swipe from an
 *   edge shows them for a moment (immersive mode), so a thumb near an edge
 *   stays in the game.
 * - The game draws beside the camera hole too, and keeps its buttons clear
 *   of it through the page's safe-area insets (Capacitor's SystemBars hands
 *   the cutout to the web view).
 * - The screen never locks while the game is open: briefings, waiting and
 *   watching can go a while without a touch, and a locked phone drops its
 *   game connection.
 * Landscape is the manifest's (sensorLandscape).
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // The app's own plugins, before the bridge starts.
        registerPlugin(GoogleSignInPlugin.class);
        registerPlugin(MatchNetworkPlugin.class);
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams attributes = window.getAttributes();
            attributes.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(attributes);
        }
        // Edge to edge on every Android version, as Android 15 and later do
        // anyway: the page, not the window, keeps clear of bars and cutout.
        WindowCompat.setDecorFitsSystemWindows(window, false);
        hideSystemBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        // A system dialog or the keyboard can bring the bars back.
        if (hasFocus) hideSystemBars();
    }

    private void hideSystemBars() {
        Window window = getWindow();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
        controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsetsCompat.Type.systemBars());
    }
}
