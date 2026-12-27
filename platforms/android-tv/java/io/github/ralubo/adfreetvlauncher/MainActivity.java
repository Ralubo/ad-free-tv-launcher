package io.github.ralubo.adfreetvlauncher;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Shows the shared interface in a WebView. The counterpart in JavaScript is platform.js. */
public class MainActivity extends Activity {
    private static final String ICONS = "https://launcher.invalid/icon/";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        if (Build.VERSION.SDK_INT >= 26) { web.setDefaultFocusHighlightEnabled(false); }
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setTextZoom(100);
        // The page is 1920 pixels wide (viewport in index.html) and is scaled to the screen, whatever its density
        web.getSettings().setUseWideViewPort(true);
        web.getSettings().setLoadWithOverviewMode(true);
        web.setWebViewClient(new Client());
        web.addJavascriptInterface(new Bridge(), "AndroidTv");
        setContentView(web);
        web.requestFocus();
        web.loadUrl("file:///android_asset/index.html");
        AutoStart.start(this, false);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    // The page decides what Back means: close a menu or leave the launcher
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("Launcher.platform.back()", null);
    }

    /** One entry per app that can be opened: everything made for TVs plus other apps the user installed. */
    private Map<String, ResolveInfo> launchable() {
        Map<String, ResolveInfo> apps = new LinkedHashMap<>();
        for (String category : new String[] { Intent.CATEGORY_LEANBACK_LAUNCHER, Intent.CATEGORY_LAUNCHER }) {
            Intent query = new Intent(Intent.ACTION_MAIN).addCategory(category);
            for (ResolveInfo info : getPackageManager().queryIntentActivities(query, 0)) {
                String id = info.activityInfo.packageName;
                boolean system = (info.activityInfo.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) != 0;
                if (id.equals(getPackageName()) || id.startsWith("com.android.") || apps.containsKey(id)) { continue; }
                if (system && category.equals(Intent.CATEGORY_LAUNCHER)) { continue; }
                apps.put(id, info);
            }
        }
        return apps;
    }

    private static boolean hasBanner(ResolveInfo info) {
        return info.activityInfo.getBannerResource() != 0;
    }

    /** Called from JavaScript, only by the bundled page. */
    private class Bridge {
        @JavascriptInterface
        public String getApps() throws JSONException {
            PackageManager manager = getPackageManager();
            JSONArray list = new JSONArray();
            for (Map.Entry<String, ResolveInfo> app : launchable().entrySet()) {
                list.put(new JSONObject()
                    .put("id", app.getKey())
                    .put("name", app.getValue().activityInfo.applicationInfo.loadLabel(manager).toString())
                    .put("icon", ICONS + app.getKey())
                    .put("banner", hasBanner(app.getValue())));
            }
            return list.toString();
        }

        @JavascriptInterface
        public boolean launch(String id) {
            Intent intent = getPackageManager().getLeanbackLaunchIntentForPackage(id);
            if (intent == null) { intent = getPackageManager().getLaunchIntentForPackage(id); }
            if (intent == null) { return false; }
            try {
                startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                return true;
            } catch (RuntimeException error) { // not found or not exported
                return false;
            }
        }

        /** "on", "off" or empty if the system does not allow it. */
        @JavascriptInterface
        public String getAutoStart() {
            return !AutoStart.isSupported() ? "" : AutoStart.isEnabled(MainActivity.this) ? "on" : "off";
        }

        @JavascriptInterface
        public void setAutoStart(boolean on) {
            AutoStart.setEnabled(MainActivity.this, on);
        }

        // Closing would bring back whatever app was open before, so leave to the home screen
        @JavascriptInterface
        public void exit() {
            startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }
    }

    /** Delivers the pictures of the installed apps. Nothing is loaded from the network. */
    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (!url.startsWith(ICONS)) { return null; }
            try {
                return new WebResourceResponse("image/png", null, new ByteArrayInputStream(picture(url.substring(ICONS.length()))));
            } catch (Exception error) { // the page falls back to its own logo or the name
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
        }

        private byte[] picture(String id) throws PackageManager.NameNotFoundException {
            ResolveInfo info = launchable().get(id);
            if (info == null) { throw new PackageManager.NameNotFoundException(id); }
            boolean banner = hasBanner(info);
            Drawable drawable = banner ? info.activityInfo.loadBanner(getPackageManager()) : info.loadIcon(getPackageManager());
            Bitmap bitmap = Bitmap.createBitmap(banner ? 512 : 256, banner ? 288 : 256, Bitmap.Config.ARGB_8888);
            drawable.setBounds(0, 0, bitmap.getWidth(), bitmap.getHeight());
            drawable.draw(new Canvas(bitmap));
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out);
            bitmap.recycle();
            return out.toByteArray();
        }
    }
}
