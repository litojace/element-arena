package com.litojace.elementarena;

import android.content.Context;
import android.net.wifi.WifiManager;
import android.os.Build;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Low-latency Wi-Fi while a match runs (docs/android-app.md, "Wi-Fi in a
 * match"). Android's Wi-Fi power saving holds packets back between beacons,
 * which doubled the game's round trip on a Moto, but only during play. A
 * low-latency Wi-Fi lock turns that off; Android honours it only for an app
 * in the foreground with its screen on, so the lock is dropped whenever the
 * app goes to the background and taken again when it comes back mid-match.
 *
 * The game asks for it from apps/client/src/native-app/match-network.ts:
 * hold() when a match starts, release() when it ends.
 * WIFI_MODE_FULL_LOW_LATENCY needs Android 10 (API 29); older phones keep
 * Android's default.
 */
@CapacitorPlugin(name = "MatchNetwork")
public class MatchNetworkPlugin extends Plugin {

    static final String LOCK_TAG = "arena-match";

    private WifiManager.WifiLock lock;
    /** The game wants the lock (a match is on), whether or not it is held now. */
    private boolean wanted = false;

    @PluginMethod
    public void hold(PluginCall call) {
        synchronized (this) {
            wanted = true;
            acquire();
        }
        call.resolve();
    }

    @PluginMethod
    public void release(PluginCall call) {
        synchronized (this) {
            wanted = false;
            drop();
        }
        call.resolve();
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        synchronized (this) {
            drop();
        }
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        synchronized (this) {
            if (wanted) acquire();
        }
    }

    @Override
    protected void handleOnDestroy() {
        synchronized (this) {
            wanted = false;
            drop();
        }
        super.handleOnDestroy();
    }

    private void acquire() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return;
        if (lock == null) {
            WifiManager wifi = (WifiManager) getContext().getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wifi == null) return;
            lock = wifi.createWifiLock(WifiManager.WIFI_MODE_FULL_LOW_LATENCY, LOCK_TAG);
            lock.setReferenceCounted(false);
        }
        if (!lock.isHeld()) lock.acquire();
    }

    private void drop() {
        if (lock != null && lock.isHeld()) lock.release();
    }
}
