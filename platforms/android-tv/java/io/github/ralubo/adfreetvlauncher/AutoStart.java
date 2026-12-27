package io.github.ralubo.adfreetvlauncher;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.IBinder;

/**
 * Opens the launcher when the device starts or wakes up. Android only reports waking up to running apps,
 * so this small service stays active in a process of its own, without the WebView.
 */
public class AutoStart extends Service {
    private static final String SETTINGS = "launcher";
    private static final String ENABLED = "autostart";
    private static final String OPEN = "open";

    private final BroadcastReceiver screenOn = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) { open(); }
    };

    /** Since Android 10 apps may no longer open themselves from the background. */
    static boolean isSupported() {
        return Build.VERSION.SDK_INT < 29;
    }

    static boolean isEnabled(Context context) {
        return isSupported() && context.getSharedPreferences(SETTINGS, MODE_PRIVATE).getBoolean(ENABLED, true);
    }

    static void setEnabled(Context context, boolean on) {
        context.getSharedPreferences(SETTINGS, MODE_PRIVATE).edit().putBoolean(ENABLED, on).commit();
        if (on) { start(context, false); } else { context.stopService(new Intent(context, AutoStart.class)); }
    }

    static void start(Context context, boolean open) {
        if (!isEnabled(context)) { return; }
        Intent service = new Intent(context, AutoStart.class).putExtra(OPEN, open);
        if (Build.VERSION.SDK_INT >= 26) { context.startForegroundService(service); } else { context.startService(service); }
    }

    /** Called by the system after starting and after an update of the launcher. */
    public static class Boot extends BroadcastReceiver {
        @Override
        public void onReceive(Context context, Intent intent) {
            start(context, Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction()));
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        startForeground(1, notification());
        registerReceiver(screenOn, new IntentFilter(Intent.ACTION_SCREEN_ON));
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int id) {
        if (intent != null && intent.getBooleanExtra(OPEN, false)) { open(); }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        unregisterReceiver(screenOn);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void open() {
        startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    // Android requires a notification for a permanent service. It has the lowest priority and makes no sound.
    @SuppressWarnings("deprecation")
    private Notification notification() {
        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(ENABLED, "Launcher", NotificationManager.IMPORTANCE_MIN));
            builder = new Notification.Builder(this, ENABLED);
        } else {
            builder = new Notification.Builder(this).setPriority(Notification.PRIORITY_MIN);
        }
        return builder.setSmallIcon(R.drawable.icon).setContentTitle("Launcher").build();
    }
}
