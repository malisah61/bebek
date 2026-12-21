package com.sahinapps.ninni;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/** www/ klasöründeki uygulamayı telefonun içinden açar. İnternet izni yoktur. */
public class MainActivity extends Activity {
  static final String HOST = "ninni.local";
  static final int PICK = 1, SAVE = 2;
  WebView web;
  ValueCallback<Uri[]> picker;
  String pending;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if (b != null) pending = b.getString("pending");
    web = new WebView(this);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath() == null || u.getPath().length() < 2 ? "index.html" : u.getPath().substring(1);
        try {
          return new WebResourceResponse(mime(p), p.endsWith(".png") ? null : "utf-8", getAssets().open(p));
        } catch (Exception e) {
          return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.emptyMap(), null);
        }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        external(r.getUrl());
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        try {
          startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE), PICK);
        } catch (Exception e) { picker = null; return false; }
        return true;
      }
    });
    web.loadUrl("https://" + HOST + "/index.html");
  }

  static String mime(String p) {
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js")) return "text/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".png")) return "image/png";
    return "application/json";
  }

  void external(Uri u) {
    if (!"https".equals(u.getScheme())) return;
    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { say("Tarayıcı bulunamadı"); }
  }

  void say(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

  class Bridge {
    @JavascriptInterface public void shareText(String t) {
      runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "Paylaş")));
    }
    @JavascriptInterface public void saveFile(String name, String text) {
      runOnUiThread(() -> {
        pending = text;
        try {
          startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE, name), SAVE);
        } catch (Exception e) { say("Dosya kaydedici bulunamadı"); }
      });
    }
    @JavascriptInterface public void keepOn(boolean on) {
      runOnUiThread(() -> {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      });
    }
  }

  @Override protected void onActivityResult(int req, int res, Intent d) {
    super.onActivityResult(req, res, d);
    Uri u = res == RESULT_OK && d != null ? d.getData() : null;
    if (req == PICK && picker != null) { picker.onReceiveValue(u == null ? null : new Uri[]{u}); picker = null; }
    if (req == SAVE && u != null && pending != null) {
      try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
        o.write(pending.getBytes(StandardCharsets.UTF_8));
        say("Yedek kaydedildi");
      } catch (Exception e) { say("Yedek kaydedilemedi"); }
      pending = null;
    }
  }

  // Kayıt ekranı açıkken Android uygulamayı kapatırsa yedek metni kaybolmasın (çok büyükse atlanır).
  @Override protected void onSaveInstanceState(Bundle b) {
    super.onSaveInstanceState(b);
    if (pending != null && pending.length() < 200000) b.putString("pending", pending);
  }

  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.geri&&geri()", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
  }
}
