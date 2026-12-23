package app.streamly.tele;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/** Le site Streamly en plein écran sur la télé. L'interface à la télécommande est dans le site (nocta/tele.mjs) : quand le site change, l'appli n'a pas à être refaite. */
public class Ecran extends Activity {
  static final String MAISON = "max65654.github.io", SITE = "https://" + MAISON + "/cine-tracker/";
  private final Handler plus = new Handler(Looper.getMainLooper());
  private FrameLayout fond;
  private WebView page;
  private View plein, panne;
  private WebChromeClient.CustomViewCallback finPlein;
  private boolean rate;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
    fond = new FrameLayout(this);
    setContentView(fond);
    if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    ouvre();
  }

  private void ouvre() {
    page = new WebView(this);
    page.setBackgroundColor(Color.TRANSPARENT);
    page.setVerticalScrollBarEnabled(false); page.setHorizontalScrollBarEnabled(false);
    WebSettings s = page.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setUseWideViewPort(true);
    s.setLoadWithOverviewMode(true);
    s.setSupportZoom(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setUserAgentString(s.getUserAgentString() + " StreamlyTV/1");
    page.setWebViewClient(new WebViewClient() {
      /* seul le site reste dans l'appli ; un autre lien s'ouvre ailleurs */
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!r.isForMainFrame() || ("https".equals(u.getScheme()) && MAISON.equals(u.getHost()))) return false;
        dehors(u);
        return true;
      }
      @Override public void onPageStarted(WebView v, String u, Bitmap i) { rate = false; }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) { rate = true; enPanne(); } }
      @Override public void onPageFinished(WebView v, String u) { if (!rate) { repare(); page.requestFocus(); } }
      /* la page a manqué de mémoire : on la rouvre au lieu de planter */
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        fond.removeAllViews(); plein = null; panne = null; finPlein = null; v.destroy(); page = null;
        plus.postDelayed(new Runnable() { @Override public void run() { if (!isFinishing() && !isDestroyed()) ouvre(); } }, 400);
        return true;
      }
    });
    page.setWebChromeClient(new WebChromeClient() {
      @Override public void onShowCustomView(View v, CustomViewCallback c) {
        if (plein != null) { c.onCustomViewHidden(); return; }
        plein = v; finPlein = c; v.setBackgroundColor(Color.BLACK); fond.addView(v, remplit()); v.requestFocus();
      }
      @Override public void onHideCustomView() { if (plein == null) return; fond.removeView(plein); plein = null; finPlein = null; page.requestFocus(); }
      @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(2, 2, Bitmap.Config.ARGB_8888); }
    });
    fond.addView(page, 0, remplit());
    page.requestFocus();
    page.loadUrl(SITE);
  }

  private static FrameLayout.LayoutParams remplit() { return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT); }

  private void js(String t) { if (page != null) page.evaluateJavascript(t, null); }

  private void dehors(Uri u) {
    String s = u.getScheme();
    if (!"https".equals(s) && !"http".equals(s)) return;
    try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
    catch (ActivityNotFoundException e) { Toast.makeText(this, "Rien sur cette télé ne sait ouvrir ce lien", Toast.LENGTH_LONG).show(); }
  }

  /* pas de réseau au tout premier lancement (après, le site s'ouvre même sans) */
  private void enPanne() {
    if (panne != null) return;
    LinearLayout l = new LinearLayout(this);
    l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setBackgroundColor(getColorFond());
    TextView t = new TextView(this);
    t.setText("Pas de connexion à Internet.\nVérifie le Wi-Fi de la télé."); t.setTextColor(Color.WHITE); t.setTextSize(24); t.setGravity(Gravity.CENTER); t.setPadding(0, 0, 0, 40);
    Button b = new Button(this);
    b.setText("Réessayer"); b.setTextSize(20);
    b.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { if (page != null) page.loadUrl(SITE); } });
    l.addView(t); l.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    panne = l; fond.addView(l, remplit()); b.requestFocus();
  }
  private void repare() { if (panne != null) { fond.removeView(panne); panne = null; } }
  @SuppressWarnings("deprecation") private int getColorFond() { return getResources().getColor(R.color.fond); }

  /* ---------- la télécommande ---------- */
  private static String media(int k) {
    switch (k) {
      case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "MediaPlayPause";
      case KeyEvent.KEYCODE_MEDIA_PLAY: return "MediaPlay";
      case KeyEvent.KEYCODE_MEDIA_PAUSE: return "MediaPause";
      case KeyEvent.KEYCODE_MEDIA_STOP: return "MediaStop";
      case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: return "MediaFastForward";
      case KeyEvent.KEYCODE_MEDIA_REWIND: return "MediaRewind";
      default: return null;
    }
  }

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    int k = e.getKeyCode();
    boolean bas = e.getAction() == KeyEvent.ACTION_DOWN, haut = e.getAction() == KeyEvent.ACTION_UP;
    if (k == KeyEvent.KEYCODE_BACK) { if (haut && !e.isCanceled()) retour(); return true; }
    if (page == null || panne != null || plein != null) return super.dispatchKeyEvent(e);
    String m = media(k);
    if (m != null) { if (bas) js("window.dispatchEvent(new KeyboardEvent('keydown',{key:'" + m + "',bubbles:true,cancelable:true}))"); return true; }
    boolean r = super.dispatchKeyEvent(e);
    /* OK sur une case à remplir : le clavier de la télé */
    if (haut && (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER) && page.onCheckIsTextEditor()) {
      InputMethodManager i = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
      if (i != null) i.showSoftInput(page, 0);
    }
    return r;
  }

  /* Retour : le site ferme ce qui est ouvert ; quand il n'y a plus rien à fermer, l'appli se ferme */
  private void retour() {
    if (plein != null) { if (finPlein != null) finPlein.onCustomViewHidden(); return; }
    if (page == null || panne != null) { finish(); return; }
    final boolean[] vu = { false };
    page.evaluateJavascript("(function(){try{return !!(window.StreamlyTele&&StreamlyTele.retour())}catch(e){return false}})()", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (vu[0]) return; vu[0] = true; if (!"true".equals(v)) finish(); }
    });
    plus.postDelayed(new Runnable() { @Override public void run() { if (!vu[0]) { vu[0] = true; finish(); } } }, 2500);
  }

  /* on quitte l'appli (touche Accueil) : le film se met en pause */
  @Override protected void onPause() {
    js("document.querySelectorAll('video,audio').forEach(function(v){try{v.pause()}catch(e){}})");
    if (page != null) page.onPause();
    CookieManager.getInstance().flush();
    super.onPause();
  }
  @Override protected void onResume() { super.onResume(); if (page != null) { page.onResume(); page.requestFocus(); } }
  @Override protected void onDestroy() { plus.removeCallbacksAndMessages(null); if (page != null) { fond.removeAllViews(); page.destroy(); page = null; } super.onDestroy(); }
}
