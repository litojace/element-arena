package com.litojace.elementarena;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

/**
 * The Android app (docs/android-app.md): the game full screen, like the
 * iPhone app.
 *
 * - The status and navigation bars stay hidden (immersive). A swipe from an
 *   edge shows them for a moment over the game, without resizing it, and
 *   they hide again by themselves (BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE).
 *   They are hidden again whenever the game gets focus back, since
 *   Capacitor's SystemBars plugin shows them when it loads and a dialog or
 *   the app switcher can bring them back.
 * - The screen never locks while the game is open: briefings, waiting and
 *   watching can go a while without a touch, and a locked phone drops its
 *   game connection (the iPhone app's SceneDelegate does the same).
 *
 * The Back button and gesture are the game's (native.ts, android-back.ts).
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    private void hideSystemBars() {
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsetsCompat.Type.systemBars());
    }
}
