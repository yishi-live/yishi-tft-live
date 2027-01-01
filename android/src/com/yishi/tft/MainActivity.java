package com.yishi.tft;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.ViewGroup;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * 弈势 Android 独立版。
 *
 * 设计要点：
 * 1. 页面与 12 个范围的离线种子都打包在 assets 里，由应用内 LocalAssetServer（仅 127.0.0.1 回环）
 *    通过标准 HTTP 提供给 WebView。不再依赖 shouldInterceptRequest 拦截主文档/样式/脚本，
 *    避免特定系统 WebView 下出现无样式空白页；旧的 appassets 虚拟源仍保留作兼容回退。
 * 2. 前端 apk.js 内的本地数据层直接请求 MetaTFT 的公开聚合接口。由于 WebView 有跨域限制，
 *    shouldInterceptRequest 把允许的 MetaTFT GET 请求转发到原生网络栈并补上 CORS 响应头。
 *    只允许 api-hc / api-hc2 / api.metatft.com 的只读 tft-stat-api / tft-comps-api 路径，不会变成任意代理。
 * 3. 所有计算复用与 Web 版相同的 normalize.mjs（已打包进 apk.js），本类不重复实现业务逻辑。
 */
public class MainActivity extends Activity {
    private static final String TAG = "Yishi";
    private static final String LOCAL_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + LOCAL_HOST + "/index.html";
    private static final String VERSION = "1.2.4";

    private static final Set<String> ALLOWED_API_HOSTS = new HashSet<>(Arrays.asList(
            "api-hc.metatft.com", "api-hc2.metatft.com", "api.metatft.com"));

    private static final int CONNECT_TIMEOUT_MS = 12000;
    private static final int READ_TIMEOUT_MS = 15000;
    private static final int MAX_UPSTREAM_BYTES = 16 * 1024 * 1024;
    private static final String MOBILE_UA =
            "Mozilla/5.0 (Linux; Android 12; Redmi K40) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";

    private static final String CSP =
            "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; " +
            "script-src 'self'; connect-src 'self' https://api-hc.metatft.com https://api-hc2.metatft.com https://api.metatft.com https://api.github.com; " +
            "font-src 'self'; base-uri 'self'; form-action 'self'";

    private WebView webView;
    private LocalAssetServer assetServer;
    private Handler mainHandler;
    private Runnable watchdog;
    private boolean fallbackDialogShown = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(7, 11, 18));
        getWindow().setNavigationBarColor(Color.rgb(7, 11, 18));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(7, 11, 18));
        webView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        mainHandler = new Handler(Looper.getMainLooper());

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setLoadsImagesAutomatically(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportMultipleWindows(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setUserAgentString(MOBILE_UA);
        webView.setWebViewClient(new LocalClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                if (message != null) {
                    String text = message.message() + " @" + message.sourceId() + ":" + message.lineNumber();
                    if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.e(TAG, text);
                    else Log.d(TAG, text);
                }
                return true;
            }
        });
        setContentView(webView);
        // 本地页面改为标准回环 HTTP 服务：主文档、样式、脚本与素材是普通 HTTP 加载，不再依赖拦截器时机。
        // 仅当本机回环服务无法启动时才退回 appassets 拦截路径。
        String pageUrl = START_URL;
        try {
            assetServer = new LocalAssetServer(getAssets(), getApplicationInfo().sourceDir);
            assetServer.start();
            pageUrl = assetServer.indexUrl();
        } catch (Exception e) {
            Log.w(TAG, "local asset server unavailable; fallback to virtual host: " + e.getMessage());
            assetServer = null;
        }
        final String launchUrl = pageUrl;
        // 不恢复旧 WebView 状态：上次进程可能用了不同端口（例如回退随机端口）或旧 appassets 源，
        // 恢复出的 URL 不再属于本次 LocalAssetServer；统一加载本次服务的 launchUrl，避免白屏与“重新加载”重试旧地址。
        // 必须在 WebViewClient 与回环服务就绪后再触发第一次加载。
        webView.addJavascriptInterface(new OrientationBridge(), "YishiNative");
        webView.loadUrl(launchUrl);
        armWatchdog(15000);
    }

    /** 供前端「横屏/竖屏」按钮调用：只暴露屏幕方向切换，不暴露任何敏感数据。 */
    private class OrientationBridge {
        @JavascriptInterface
        public void setOrientation(final String mode) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if ("landscape".equals(mode)) {
                        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                    } else if ("portrait".equals(mode)) {
                        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
                    } else {
                        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                    }
                }
            });
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (mainHandler != null) mainHandler.removeCallbacksAndMessages(null);
        if (assetServer != null) {
            assetServer.shutdown();
            assetServer = null;
        }
        if (webView != null) {
            webView.stopLoading();
            webView.setWebChromeClient(null);
            webView.setWebViewClient(null);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    /* ------------------------------ 加载失败兜底与外链 ------------------------------ */

    private void armWatchdog(long delayMs) {
        if (mainHandler == null) return;
        if (watchdog == null) {
            watchdog = new Runnable() {
                @Override
                public void run() {
                    verifyBooted();
                }
            };
        }
        mainHandler.removeCallbacks(watchdog);
        mainHandler.postDelayed(watchdog, delayMs);
    }

    private void verifyBooted() {
        final WebView current = webView;
        if (current == null || fallbackDialogShown || isFinishing()) return;
        String script = "(function(){try{" +
                "if(window.__YISHI_BOOTED__===true)return true;" +
                "if(document.querySelector('.boot-error-card'))return true;" +
                "var t=document.getElementById('tabbar');" +
                "if(t&&!t.hidden){var cs=getComputedStyle(document.body);" +
                "if(cs&&cs.backgroundColor&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='rgb(255, 255, 255)')return true;}" +
                "return false;}catch(e){return false;}})()";
        current.evaluateJavascript(script, new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String value) {
                if (!"true".equals(value) && !fallbackDialogShown) showBootProblem();
            }
        });
    }

    private void showBootProblem() {
        if (fallbackDialogShown || isFinishing() || webView == null) return;
        fallbackDialogShown = true;
        String diagnostic = assetServer == null ? "" : assetServer.lastFailure();
        String currentUrl = webView.getUrl();
        if (currentUrl != null && !currentUrl.isEmpty()) diagnostic = (diagnostic.isEmpty() ? "" : diagnostic + "；") + "当前页面：" + currentUrl;
        String message = "如果应用长时间停在空白页或没有正常显示，可以这样处理：\n\n" +
                "1. 在系统应用商店更新「Android System WebView」与 Chrome；\n" +
                "2. 返回应用后点「重新加载」；\n" +
                "3. 仍不行请卸载后安装最新 APK（应用内「我的 → 检查更新」或 GitHub Releases）。\n\n" +
                "弈势 Android 版不依赖电脑或隧道，页面、素材与离线种子都在安装包内。" +
                (diagnostic.isEmpty() ? "" : "\n\n诊断：" + diagnostic);
        new AlertDialog.Builder(this)
                .setTitle("页面加载遇到问题")
                .setMessage(message)
                .setPositiveButton("重新加载", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        fallbackDialogShown = false;
                        if (webView != null) {
                            webView.reload();
                            armWatchdog(15000);
                        }
                    }
                })
                .setNegativeButton("退出", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        finish();
                    }
                })
                .setOnCancelListener(new DialogInterface.OnCancelListener() {
                    @Override
                    public void onCancel(DialogInterface dialog) {
                        fallbackDialogShown = false;
                    }
                })
                .show();
    }

    private boolean isLocalUri(Uri uri) {
        if (uri == null) return false;
        String host = uri.getHost();
        if (host == null) return false;
        return "127.0.0.1".equals(host) || "localhost".equalsIgnoreCase(host) || LOCAL_HOST.equalsIgnoreCase(host);
    }

    private boolean openInBrowser(Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme();
        if (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme)) return true;
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            return true;
        } catch (Exception e) {
            Log.w(TAG, "cannot open external url: " + e.getMessage());
            return false;
        }
    }

    private class LocalClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request == null ? null : request.getUrl();
            if (uri == null) return false;
            if (isLocalUri(uri)) return false;
            return openInBrowser(uri);
        }

        @Override
        @SuppressWarnings("deprecation")
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            Uri uri = Uri.parse(url);
            if (isLocalUri(uri)) return false;
            return openInBrowser(uri);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            armWatchdog(6000);
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            if (request == null || request.getUrl() == null) return null;
            Uri uri = request.getUrl();
            String host = uri.getHost();
            String method = request.getMethod() == null ? "GET" : request.getMethod();
            if (host == null) return null;

            if (LOCAL_HOST.equalsIgnoreCase(host)) {
                if (!"GET".equalsIgnoreCase(method) && !"HEAD".equalsIgnoreCase(method)) {
                    return textResponse(405, "Method Not Allowed", "只支持读取本地资源");
                }
                return serveLocal(uri);
            }

            if (ALLOWED_API_HOSTS.contains(host.toLowerCase(Locale.ROOT))) {
                if ("OPTIONS".equalsIgnoreCase(method)) {
                    return new WebResourceResponse("text/plain", "utf-8", 204, "No Content", corsHeaders(), new ByteArrayInputStream(new byte[0]));
                }
                if (!"GET".equalsIgnoreCase(method)) {
                    return textResponse(405, "Method Not Allowed", "只支持只读请求");
                }
                String path = uri.getPath();
                if (path == null || !(path.startsWith("/tft-stat-api/") || path.startsWith("/tft-comps-api/"))) {
                    return textResponse(403, "Forbidden", "不允许访问该上游路径");
                }
                return proxyUpstream(uri);
            }

            return null;
        }
    }

    /* ------------------------------ 本地内置资源 ------------------------------ */

    private WebResourceResponse serveLocal(Uri uri) {
        String path = uri.getPath();
        if (path == null || path.isEmpty() || "/".equals(path)) path = "/index.html";
        if (path.startsWith("/")) path = path.substring(1);
        if (path.contains("..") || path.indexOf('\0') >= 0) {
            return textResponse(404, "Not Found", "资源不存在");
        }
        if (path.endsWith("/")) path += "index.html";
        String assetPath = path.startsWith("apk-data/") ? path : "www/" + path;
        String mime = mimeFor(path);
        InputStream stream = null;
        try {
            stream = getAssets().open(assetPath);
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-cache");
            headers.put("X-Content-Type-Options", "nosniff");
            if ("index.html".equals(path) || path.endsWith("/index.html")) {
                headers.put("Content-Security-Policy", CSP);
            }
            String encoding = mime.startsWith("text/") || mime.contains("json") || mime.contains("javascript") || mime.contains("svg") ? "utf-8" : null;
            WebResourceResponse response = new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
            if (android.os.Build.VERSION.SDK_INT >= 21) {
                response.setStatusCodeAndReasonPhrase(200, "OK");
            }
            return response;
        } catch (IOException e) {
            if (stream != null) {
                try {
                    stream.close();
                } catch (IOException ignored) {
                }
            }
            return textResponse(404, "Not Found", "资源不存在：" + path);
        }
    }

    private static String mimeFor(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "text/javascript";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".webmanifest")) return "application/manifest+json";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".ico")) return "image/x-icon";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    /* ------------------------------ MetaTFT 只读代理 ------------------------------ */

    private WebResourceResponse proxyUpstream(Uri uri) {
        HttpURLConnection connection = null;
        try {
            URL url = new URL(uri.toString());
            connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(READ_TIMEOUT_MS);
            connection.setInstanceFollowRedirects(true);
            connection.setUseCaches(false);
            // 这些头在浏览器/WebView 中属于禁止设置的请求头，所以在原生层补齐
            connection.setRequestProperty("User-Agent", MOBILE_UA);
            connection.setRequestProperty("Origin", "https://www.metatft.com");
            connection.setRequestProperty("Referer", "https://www.metatft.com/");
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("Accept-Encoding", "identity");
            connection.connect();

            int status = connection.getResponseCode();
            InputStream input = status >= 200 && status < 300 ? connection.getInputStream() : connection.getErrorStream();
            byte[] body = readLimited(input, MAX_UPSTREAM_BYTES);
            String contentType = connection.getContentType();
            String mime = contentType != null && !contentType.isEmpty() ? contentType.split(";")[0].trim() : "application/json";
            if (mime.isEmpty()) mime = "application/json";
            String reason = connection.getResponseMessage();
            if (reason == null || reason.isEmpty()) reason = status >= 200 && status < 300 ? "OK" : "Upstream Error";
            Map<String, String> headers = corsHeaders();
            headers.put("Cache-Control", "no-store");
            return new WebResourceResponse(mime, "utf-8", status, reason, headers, new ByteArrayInputStream(body));
        } catch (Exception e) {
            Log.w(TAG, "upstream request failed: " + uri + " — " + e.getMessage());
            byte[] body = ("{\"error\":\"upstream unavailable\",\"detail\":" + jsonQuote(String.valueOf(e.getMessage())) + "}")
                    .getBytes(StandardCharsets.UTF_8);
            return new WebResourceResponse("application/json", "utf-8", 502, "Bad Gateway", corsHeaders(), new ByteArrayInputStream(body));
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private static byte[] readLimited(InputStream input, int maxBytes) throws IOException {
        if (input == null) return new byte[0];
        try (InputStream in = input; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int total = 0;
            int read;
            while ((read = in.read(buffer)) != -1) {
                total += read;
                if (total > maxBytes) throw new IOException("upstream response too large");
                out.write(buffer, 0, read);
            }
            return out.toByteArray();
        }
    }

    private static Map<String, String> corsHeaders() {
        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "*");
        headers.put("Access-Control-Allow-Methods", "GET, OPTIONS");
        headers.put("Access-Control-Allow-Headers", "*");
        headers.put("X-Content-Type-Options", "nosniff");
        return headers;
    }

    private static WebResourceResponse textResponse(int status, String reason, String text) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Cache-Control", "no-store");
        headers.put("Access-Control-Allow-Origin", "*");
        return new WebResourceResponse("text/plain", "utf-8", status, reason, headers,
                new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8)));
    }

    private static String jsonQuote(String s) {
        if (s == null) return "\"\"";
        StringBuilder b = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '\\': b.append("\\\\"); break;
                case '"': b.append("\\\""); break;
                case '\n': b.append("\\n"); break;
                case '\r': b.append("\\r"); break;
                case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20) b.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
                    else b.append(c);
            }
        }
        return b.append('"').toString();
    }
}
