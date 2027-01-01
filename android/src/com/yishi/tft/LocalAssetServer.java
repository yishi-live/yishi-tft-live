package com.yishi.tft;

import android.content.res.AssetManager;
import android.util.Log;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/**
 * 仅供本应用 WebView 使用的回环 HTTP 服务（127.0.0.1，优先固定端口 47870，被占用时才用临时端口）。
 *
 * 为什么需要它：早期版本通过 shouldInterceptRequest 提供所有本地资源，在部分系统 WebView /
 * 特定网络环境下可能出现主文档或样式脚本没有完整拦截，表现为「只有深色背景和极小未样式文本」。
 * 改为由标准 HTTP 服务提供 assets/www 与 assets/apk-data 后，WebView 只做普通 HTTP 访问，
 * 不再依赖对自身页面请求的拦截时机；MetaTFT 的跨域请求仍由 MainActivity 的原生白名单代理处理。
 *
 * 安全：只绑定回环地址、只支持 GET/HEAD、只读取 APK assets，拒绝路径穿越；
 * 不暴露任何用户数据或文件系统路径。android:networkSecurityConfig 只为回环地址放行明文。
 */
public final class LocalAssetServer {
    private static final String TAG = "YishiAssetServer";
    private static final int MAX_CONNECTIONS_BACKLOG = 64;
    private static final int IO_THREADS = 4;
    // 固定优先端口：WebView 的 localStorage 按“协议+主机+端口”隔离，若每次启动都换随机端口，
    // 收藏/对比/偏好与离线缓存会在重启后丢失。优先复用同一端口；仅当被其他进程占用时才回退随机端口。
    private static final int PREFERRED_PORT = 47870;
    private static final String CSP =
            "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; " +
            "script-src 'self'; connect-src 'self' https://api-hc.metatft.com https://api-hc2.metatft.com https://api.metatft.com https://api.github.com; " +
            "font-src 'self'; base-uri 'self'; form-action 'self'";

    private final AssetManager assets;
    private final String apkPath;
    private ZipFile apkZip;
    private volatile String lastFailure = "";
    private ServerSocket serverSocket;
    private ExecutorService pool;
    private volatile boolean running = false;
    private int port = -1;

    public LocalAssetServer(AssetManager assets) {
        this(assets, null);
    }

    /**
     * @param apkPath 当前安装包 APK 的绝对路径（ApplicationInfo.sourceDir）。
     *                读取资源时先直接读 APK zip（绕开个别 ROM 上 AssetManager 压缩资源异常），
     *                找不到或失败时再回退 AssetManager。
     */
    public LocalAssetServer(AssetManager assets, String apkPath) {
        this.assets = assets;
        this.apkPath = apkPath;
    }

    /** 最近一次资源读取失败的诊断文本（仅用于加载失败对话框，不出现在正常页面）。 */
    public String lastFailure() {
        return lastFailure == null ? "" : lastFailure;
    }

    public synchronized int start() throws IOException {
        if (running && port > 0) return port;
        ServerSocket socket = new ServerSocket();
        socket.setReuseAddress(true);
        try {
            socket.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), PREFERRED_PORT), MAX_CONNECTIONS_BACKLOG);
        } catch (IOException busy) {
            Log.w(TAG, "preferred port " + PREFERRED_PORT + " busy; falling back to an ephemeral port");
            try {
                socket.close();
            } catch (IOException ignored) {
            }
            socket = new ServerSocket();
            socket.setReuseAddress(true);
            socket.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), 0), MAX_CONNECTIONS_BACKLOG);
        }
        serverSocket = socket;
        port = socket.getLocalPort();
        running = true;
        pool = Executors.newFixedThreadPool(IO_THREADS);
        Thread acceptor = new Thread(new Runnable() {
            @Override
            public void run() {
                acceptLoop();
            }
        }, "yishi-asset-accept");
        acceptor.setDaemon(true);
        acceptor.start();
        Log.i(TAG, "local asset server started on 127.0.0.1:" + port);
        Log.i(TAG, "asset sourceDir=" + apkPath + " preferred-port=" + PREFERRED_PORT);
        return port;
    }

    public String indexUrl() {
        return "http://127.0.0.1:" + port + "/index.html";
    }

    public synchronized void shutdown() {
        running = false;
        if (serverSocket != null) {
            try {
                serverSocket.close();
            } catch (IOException ignored) {
            }
            serverSocket = null;
        }
        if (pool != null) {
            pool.shutdownNow();
            pool = null;
        }
        synchronized (this) {
            if (apkZip != null) {
                try {
                    apkZip.close();
                } catch (IOException ignored) {
                }
                apkZip = null;
            }
        }
    }

    private void acceptLoop() {
        ServerSocket socket = serverSocket;
        if (socket == null) return;
        while (running) {
            try {
                final Socket client = socket.accept();
                ExecutorService currentPool = pool;
                if (currentPool == null) {
                    closeQuietly(client);
                    continue;
                }
                currentPool.execute(new Runnable() {
                    @Override
                    public void run() {
                        handleClient(client);
                    }
                });
            } catch (IOException e) {
                if (running) Log.w(TAG, "accept failed: " + e.getMessage());
            } catch (RuntimeException e) {
                if (running) Log.w(TAG, "accept rejected: " + e.getMessage());
            }
        }
    }

    private void handleClient(Socket client) {
        try {
            handleClientInner(client);
        } catch (Exception e) {
            Log.d(TAG, "request failed: " + e.getMessage());
        } finally {
            closeQuietly(client);
        }
    }

    private void handleClientInner(Socket client) throws IOException {
        client.setSoTimeout(10000);
        BufferedReader reader = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.US_ASCII));
        String requestLine = reader.readLine();
        if (requestLine == null || requestLine.isEmpty()) return;
        String[] parts = requestLine.split(" ");
        if (parts.length < 2) {
            writeText(client, 400, "Bad Request", "请求格式无效");
            return;
        }
        String method = parts[0];
        String target = parts[1];
        if (!"GET".equals(method) && !"HEAD".equals(method)) {
            writeText(client, 405, "Method Not Allowed", "只允许 GET 读取内置资源");
            return;
        }
        int question = target.indexOf('?');
        if (question >= 0) target = target.substring(0, question);
        String path;
        try {
            path = URLDecoder.decode(target, "UTF-8");
        } catch (IllegalArgumentException e) {
            writeText(client, 400, "Bad Request", "路径编码无效");
            return;
        }
        if (!path.startsWith("/") || path.contains("..") || path.indexOf('\0') >= 0) {
            writeText(client, 403, "Forbidden", "非法路径");
            return;
        }

        String assetPath;
        if ("/".equals(path)) {
            assetPath = "www/index.html";
        } else if (path.startsWith("/apk-data/")) {
            assetPath = path.substring(1);
        } else {
            assetPath = "www" + path;
            if (assetPath.endsWith("/")) assetPath += "index.html";
        }
        if (assetPath.contains("..")) {
            writeText(client, 403, "Forbidden", "非法路径");
            return;
        }

        byte[] body;
        try {
            body = readAsset(assetPath);
        } catch (IOException e) {
            if (lastFailure == null || lastFailure.isEmpty()) {
                lastFailure = "未能在安装包内读取 " + assetPath + "（" + e.getClass().getSimpleName() + "）";
            }
            Log.w(TAG, "404 " + assetPath + " lastFailure=" + lastFailure, e);
            writeText(client, 404, "Not Found", "资源不存在");
            return;
        }

        String mime = mimeFor(assetPath);
        StringBuilder headers = new StringBuilder();
        headers.append("HTTP/1.1 200 OK\r\n");
        boolean textual = mime.startsWith("text/") || mime.contains("json") || mime.contains("javascript") || mime.contains("svg") || mime.contains("manifest");
        headers.append("Content-Type: ").append(mime);
        if (textual) headers.append("; charset=utf-8");
        headers.append("\r\n");
        headers.append("Content-Length: ").append(body.length).append("\r\n");
        headers.append("Cache-Control: no-cache\r\n");
        headers.append("X-Content-Type-Options: nosniff\r\n");
        if (assetPath.endsWith(".html")) {
            headers.append("Content-Security-Policy: ").append(CSP).append("\r\n");
        }
        headers.append("Connection: close\r\n\r\n");
        OutputStream out = client.getOutputStream();
        out.write(headers.toString().getBytes(StandardCharsets.US_ASCII));
        if (!"HEAD".equals(method)) out.write(body);
        out.flush();
    }

    private static void writeText(Socket client, int status, String reason, String text) {
        try {
            byte[] body = text.getBytes(StandardCharsets.UTF_8);
            String headers = "HTTP/1.1 " + status + " " + reason + "\r\n" +
                    "Content-Type: text/plain; charset=utf-8\r\n" +
                    "Content-Length: " + body.length + "\r\n" +
                    "Cache-Control: no-store\r\n" +
                    "Connection: close\r\n\r\n";
            OutputStream out = client.getOutputStream();
            out.write(headers.getBytes(StandardCharsets.US_ASCII));
            out.write(body);
            out.flush();
        } catch (IOException ignored) {
        }
    }

    private static byte[] readAll(InputStream input) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int read;
        while ((read = input.read(buffer)) != -1) out.write(buffer, 0, read);
        return out.toByteArray();
    }

    /**
     * 双通道读资源：先 APK zip 直读，再 AssetManager。
     * 某些 HarmonyOS / WebView 环境出现 assets.open("www/index.html") 失败（页面只显示 404 的“资源不存在”），
     * 而安装包内 assets/www/index.html 确实存在；APK 直读可规避该问题，也不依赖资源读取线程。
     */
    private byte[] readAsset(String assetPath) throws IOException {
        lastFailure = "";
        IOException zipError = null;
        if (apkPath != null) {
            try {
                byte[] fromZip = readFromApk(assetPath);
                if (fromZip != null) return fromZip;
            } catch (IOException e) {
                zipError = e;
                Log.w(TAG, "zip read failed: " + assetPath + " — " + e.getMessage(), e);
            }
        }
        InputStream input = null;
        try {
            input = assets.open(assetPath);
            return readAll(input);
        } catch (IOException e) {
            if (zipError != null) e.addSuppressed(zipError);
            lastFailure = "读取安装包资源失败：" + assetPath + "（" + e.getMessage() + "）";
            Log.e(TAG, "AssetManager read failed: " + assetPath + " — " + e.getMessage() + (zipError == null ? "" : " (zip error: " + zipError.getMessage() + ")"), e);
            throw e;
        } finally {
            if (input != null) {
                try {
                    input.close();
                } catch (IOException ignored) {
                }
            }
        }
    }

    private byte[] readFromApk(String assetPath) throws IOException {
        if (apkPath == null) return null;
        ZipFile zip = getApkZip();
        synchronized (zip) {
            ZipEntry entry = zip.getEntry("assets/" + assetPath);
            if (entry == null) {
                // aapt2 在 Windows 上可能把条目名写成 assets/www\index.html（反斜杠）；
                // ZipFile.getEntry 对反斜杠条目不命中，这里遍历条目并把分隔符归一化为 / 再比较。
                String wanted = "assets/" + assetPath;
                java.util.Enumeration<? extends ZipEntry> allEntries = zip.entries();
                while (allEntries.hasMoreElements()) {
                    ZipEntry candidate = allEntries.nextElement();
                    if (candidate.getName().replace('\\', '/').equals(wanted)) {
                        entry = candidate;
                        break;
                    }
                }
            }
            if (entry == null || entry.isDirectory()) {
                StringBuilder seen = new StringBuilder();
                int count = 0;
                java.util.Enumeration<? extends ZipEntry> all = zip.entries();
                while (all.hasMoreElements() && count < 600) {
                    ZipEntry e = all.nextElement();
                    count++;
                    if (count <= 4 || e.getName().endsWith("index.html") || e.getName().contains("www/i")) {
                        seen.append(e.getName()).append(" | ");
                    }
                }
                Log.w(TAG, "zip entry missing: assets/" + assetPath + " apk=" + apkPath + " zipSize=" + zip.size() + " enumerated=" + count + " sample=" + seen);
                return null;
            }
            InputStream input = zip.getInputStream(entry);
            try {
                return readAll(input);
            } finally {
                try {
                    input.close();
                } catch (IOException ignored) {
                }
            }
        }
    }

    private ZipFile getApkZip() throws IOException {
        synchronized (this) {
            if (apkZip == null) apkZip = new ZipFile(apkPath);
            return apkZip;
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

    private static void closeQuietly(Socket socket) {
        try {
            socket.close();
        } catch (IOException ignored) {
        }
    }
}
