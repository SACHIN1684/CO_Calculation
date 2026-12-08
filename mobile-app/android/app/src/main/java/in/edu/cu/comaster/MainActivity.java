package in.edu.cu.comaster;

import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {

    private static final String UPDATE_MANIFEST_URL =
            "https://github.com/SACHIN1684/CO_Calculation/releases/download/android-latest/version.json";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        }

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });
    }

    private void evalJs(String js) {
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(js, null));
        }
    }

    private HttpURLConnection openWithRedirects(String rawUrl) throws Exception {
        String currentUrl = rawUrl;
        for (int i = 0; i < 6; i++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(currentUrl).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(25000);
            conn.setRequestProperty("User-Agent", "CO-MASTER-Android");
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_TEMP
                    || code == HttpURLConnection.HTTP_MOVED_PERM
                    || code == HttpURLConnection.HTTP_SEE_OTHER
                    || code == 307
                    || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) {
                    throw new Exception("Redirect without Location header");
                }
                currentUrl = new URL(new URL(currentUrl), loc).toString();
                continue;
            }
            return conn;
        }
        throw new Exception("Too many redirects");
    }

    public class AndroidBridge {

        @JavascriptInterface
        public long getInstalledVersionCode() {
            try {
                PackageInfo pInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
                return Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                        ? pInfo.getLongVersionCode()
                        : pInfo.versionCode;
            } catch (Exception e) {
                return 1L;
            }
        }

        @JavascriptInterface
        public void checkForUpdate() {
            new Thread(() -> {
                HttpURLConnection conn = null;
                try {
                    conn = openWithRedirects(UPDATE_MANIFEST_URL + "?t=" + System.currentTimeMillis());
                    if (conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                        return;
                    }
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    try (InputStream is = conn.getInputStream()) {
                        byte[] buf = new byte[4096];
                        int n;
                        while ((n = is.read(buf)) > 0) {
                            baos.write(buf, 0, n);
                        }
                    }
                    JSONObject remote = new JSONObject(baos.toString(StandardCharsets.UTF_8.name()));
                    long remoteCode = remote.optLong("versionCode", 0);
                    long installedCode = getInstalledVersionCode();
                    boolean hasUpdate = remoteCode > installedCode;

                    JSONObject payload = new JSONObject();
                    payload.put("hasUpdate", hasUpdate);
                    payload.put("installedCode", installedCode);
                    payload.put("versionCode", remoteCode);
                    payload.put("versionName", remote.optString("versionName", "latest"));
                    payload.put("notes", remote.optString("notes", "Latest CO-MASTER portal update"));
                    payload.put("apkUrl", remote.optString("apkUrl", ""));

                    String escaped = JSONObject.quote(payload.toString());
                    evalJs("window.__onCoMasterUpdateCheck && window.__onCoMasterUpdateCheck(JSON.parse(" + escaped + "));");
                } catch (Exception ignored) {
                    // Offline or manifest unavailable — skip silently
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }).start();
        }

        @JavascriptInterface
        public void downloadAndInstallUpdate(String apkUrl) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {
                runOnUiThread(() -> {
                    Toast.makeText(
                            MainActivity.this,
                            "Allow 'Install unknown apps' for CO-MASTER, then tap Update Now again.",
                            Toast.LENGTH_LONG
                    ).show();
                    Intent settingsIntent = new Intent(
                            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + getPackageName())
                    );
                    startActivity(settingsIntent);
                });
                evalJs("window.__onCoMasterUpdateError && window.__onCoMasterUpdateError('permission_required');");
                return;
            }

            new Thread(() -> {
                HttpURLConnection conn = null;
                try {
                    conn = openWithRedirects(apkUrl);
                    if (conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                        throw new Exception("HTTP " + conn.getResponseCode());
                    }
                    int total = conn.getContentLength();
                    File apkFile = new File(getCacheDir(), "CO-MASTER-update.apk");
                    try (InputStream is = conn.getInputStream();
                         FileOutputStream fos = new FileOutputStream(apkFile)) {
                        byte[] buf = new byte[16384];
                        long downloaded = 0;
                        int lastPct = -1;
                        int n;
                        while ((n = is.read(buf)) > 0) {
                            fos.write(buf, 0, n);
                            downloaded += n;
                            if (total > 0) {
                                int pct = (int) ((downloaded * 100L) / total);
                                if (pct != lastPct) {
                                    lastPct = pct;
                                    evalJs("window.__onCoMasterUpdateProgress && window.__onCoMasterUpdateProgress(" + pct + ");");
                                }
                            }
                        }
                    }

                    Uri apkUri = FileProvider.getUriForFile(
                            MainActivity.this,
                            getPackageName() + ".fileprovider",
                            apkFile
                    );

                    runOnUiThread(() -> {
                        evalJs("window.__onCoMasterUpdateProgress && window.__onCoMasterUpdateProgress(100);");
                        Intent installIntent = new Intent(Intent.ACTION_VIEW);
                        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(installIntent);
                    });
                } catch (Exception e) {
                    String errMsg = JSONObject.quote(e.getMessage() != null ? e.getMessage() : "Download failed");
                    evalJs("window.__onCoMasterUpdateError && window.__onCoMasterUpdateError(" + errMsg + ");");
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }).start();
        }

        @JavascriptInterface
        public void saveAndOpenFile(String base64Data, String filename, String mimeType) {
            try {
                String cleanBase64 = base64Data;
                int commaIdx = cleanBase64.indexOf(',');
                if (commaIdx >= 0 && cleanBase64.substring(0, commaIdx).contains("base64")) {
                    cleanBase64 = cleanBase64.substring(commaIdx + 1);
                }

                byte[] bytes = Base64.decode(cleanBase64, Base64.DEFAULT);
                String safeName = (filename == null || filename.trim().isEmpty())
                        ? "CO_MASTER_Export.csv"
                        : filename.replaceAll("[^a-zA-Z0-9._-]", "_");
                String finalMime = (mimeType == null || mimeType.trim().isEmpty())
                        ? "application/octet-stream"
                        : mimeType.split(";")[0].trim();

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, finalMime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/CO-MASTER");
                    Uri mediaUri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (mediaUri != null) {
                        try (OutputStream out = getContentResolver().openOutputStream(mediaUri)) {
                            if (out != null) {
                                out.write(bytes);
                            }
                        }
                    }
                }

                File cacheFile = new File(getCacheDir(), safeName);
                try (FileOutputStream fos = new FileOutputStream(cacheFile)) {
                    fos.write(bytes);
                }

                Uri contentUri = FileProvider.getUriForFile(
                        MainActivity.this,
                        getPackageName() + ".fileprovider",
                        cacheFile
                );

                runOnUiThread(() -> {
                    Toast.makeText(
                            MainActivity.this,
                            "Saved " + safeName + " (Downloads/CO-MASTER)",
                            Toast.LENGTH_LONG
                    ).show();

                    try {
                        Intent viewIntent = new Intent(Intent.ACTION_VIEW);
                        viewIntent.setDataAndType(contentUri, finalMime);
                        viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        if (viewIntent.resolveActivity(getPackageManager()) != null) {
                            startActivity(Intent.createChooser(viewIntent, "Open " + safeName));
                            return;
                        }
                    } catch (Exception ignored) {
                        // Fall back to Share sheet below
                    }
                    Intent shareIntent = new Intent(Intent.ACTION_SEND);
                    shareIntent.setType(finalMime);
                    shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                    shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(shareIntent, "Share or Save " + safeName));
                });
            } catch (Exception e) {
                runOnUiThread(() ->
                        Toast.makeText(MainActivity.this, "Export failed: " + e.getMessage(), Toast.LENGTH_LONG).show()
                );
            }
        }

        @JavascriptInterface
        public void openExternalUrl(String url) {
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                startActivity(intent);
            } catch (Exception e) {
                runOnUiThread(() ->
                        Toast.makeText(MainActivity.this, "Cannot open link: " + url, Toast.LENGTH_SHORT).show()
                );
            }
        }
    }
}
