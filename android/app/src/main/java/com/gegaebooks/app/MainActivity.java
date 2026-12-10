package com.gegaebooks.app;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.os.Environment;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final String SITE_URL = "https://www.gegabooks.com.ge/";
    private static final int BG = Color.rgb(16, 17, 20);
    private static final int BAR = Color.rgb(23, 24, 28);
    private static final int MUTED = Color.rgb(151, 153, 162);
    private static final int ACCENT = Color.rgb(190, 153, 94);
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private TextView[] navViews;
    private View bottomNav;
    private boolean readerImmersive = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Draw edge-to-edge, then apply the real system-bar insets to our app layout.
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        int edgeToEdgeFlags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
        // Keep system-bar icons light against the app's dark background.
        edgeToEdgeFlags &= ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        getWindow().getDecorView().setSystemUiVisibility(edgeToEdgeFlags);
        if (Build.VERSION.SDK_INT >= 29) {
            getWindow().setNavigationBarContrastEnforced(false);
            getWindow().setStatusBarContrastEnforced(false);
        }

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setClipToPadding(false);

        webView = new WebView(this);
        webView.setBackgroundColor(BG);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setAllowFileAccess(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(false);
        settings.setTextZoom(100);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost() == null ? "" : uri.getHost();
                if (host.equals("gegabooks.com.ge") || host.endsWith(".gegabooks.com.ge")) return false;
                if ("https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception ignored) {}
                    return true;
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                injectMobilePolish();
            }
        });

        webView.addJavascriptInterface(new ReaderBridge(), "GegaAndroid");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = params.createIntent();
                try { startActivityForResult(intent, 101); }
                catch (Exception e) {
                    fileCallback = null;
                    Toast.makeText(MainActivity.this, "ფაილის არჩევა ვერ მოხერხდა", Toast.LENGTH_SHORT).show();
                    return false;
                }
                return true;
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            try {
                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                request.addRequestHeader("Cookie", CookieManager.getInstance().getCookie(url));
                request.addRequestHeader("User-Agent", userAgent);
                request.setMimeType(mimeType);
                request.setTitle("GegaEbooks — ჩამოტვირთვა");
                request.setDescription("ფაილი იტვირთება");
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,
                    "GegaEbooks-" + System.currentTimeMillis());
                ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(request);
                Toast.makeText(this, "ჩამოტვირთვა დაიწყო", Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(this, "ჩამოტვირთვა ვერ დაიწყო", Toast.LENGTH_SHORT).show();
            }
        });

        root.addView(webView, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        bottomNav = createBottomNav();
        root.addView(bottomNav, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(66)));

        // Reserve the status-bar and navigation-bar areas for the system.
        // This keeps the website and our bottom app bar fully inside the safe area.
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int topInset;
            int bottomInset;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                    WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                topInset = bars.top;
                bottomInset = bars.bottom;
            } else {
                topInset = insets.getSystemWindowInsetTop();
                bottomInset = insets.getSystemWindowInsetBottom();
            }

            view.setPadding(0, topInset, 0, bottomInset);
            bottomNav.setPadding(0, 0, 0, 0);

            ViewGroup.LayoutParams navParams = bottomNav.getLayoutParams();
            navParams.height = dp(66);
            bottomNav.setLayoutParams(navParams);
            return insets;
        });

        setContentView(root);
        root.requestApplyInsets();

        if (savedInstanceState == null) webView.loadUrl(SITE_URL);
        else webView.restoreState(savedInstanceState);
    }

    private View createBottomNav() {
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER);
        bar.setBackgroundColor(BAR);
        bar.setElevation(dp(12));
        String[] icons = {"⌂", "⌕", "▤", "●"};
        String[] labels = {"მთავარი", "ძიება", "ბიბლიოთეკა", "პროფილი"};
        navViews = new TextView[4];
        for (int i = 0; i < 4; i++) {
            final int index = i;
            LinearLayout item = new LinearLayout(this);
            item.setOrientation(LinearLayout.VERTICAL);
            item.setGravity(Gravity.CENTER);
            item.setClickable(true);
            item.setFocusable(true);
            TextView text = new TextView(this);
            text.setGravity(Gravity.CENTER);
            text.setText(icons[i] + "\n" + labels[i]);
            text.setTextSize(11);
            text.setLineSpacing(dp(2), 1f);
            text.setTextColor(i == 0 ? ACCENT : MUTED);
            navViews[i] = text;
            item.addView(text);
            item.setOnClickListener(v -> onNavigation(index));
            bar.addView(item, new LinearLayout.LayoutParams(0, -1, 1f));
        }
        return bar;
    }

    private void onNavigation(int index) {
        for (int i = 0; i < navViews.length; i++) navViews[i].setTextColor(i == index ? ACCENT : MUTED);
        String script;
        switch (index) {
            case 1:
                script = "(function(){var e=document.querySelector('#search');if(e){e.scrollIntoView({behavior:'smooth',block:'center'});e.focus();}})();";
                break;
            case 2:
                script = "(function(){var e=document.querySelector('#accountPersonalStats')||document.querySelector('#accountSidebar');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});})();";
                break;
            case 3:
                script = "(function(){var e=document.querySelector('#accountSidebar');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});var b=document.querySelector('#accountLoggedOut');if(b&& !b.classList.contains('hidden')){var f=document.querySelector('#userEmail');if(f)f.focus();}})();";
                break;
            default:
                script = "window.scrollTo({top:0,behavior:'smooth'});";
                break;
        }
        webView.evaluateJavascript(script, null);
    }

    // Responsive overrides are injected only into this Android WebView.
    // The hosted website's CSS and desktop layout remain unchanged.
    private void injectMobilePolish() {
        String js = "(function(){"
            + "var head=document.head||document.getElementsByTagName('head')[0];if(!head)return;"
            + "var viewport=document.querySelector('meta[name=viewport]');"
            + "if(!viewport){viewport=document.createElement('meta');viewport.name='viewport';head.appendChild(viewport);}"
            + "viewport.content='width=device-width, initial-scale=1.0, viewport-fit=cover';"
            + "var s=document.getElementById('gega-android-polish');"
            + "if(!s){s=document.createElement('style');s.id='gega-android-polish';head.appendChild(s);}"
            + "s.textContent='html,body{width:100%!important;min-width:0!important;max-width:100%!important;overflow-x:hidden!important;background:#101114!important;-webkit-tap-highlight-color:transparent}*{box-sizing:border-box}body{margin:0!important;padding-bottom:8px!important}img,video,canvas,svg{max-width:100%}button,a,input,select,textarea{touch-action:manipulation;max-width:100%}@media screen and (max-width:760px){main{width:100%!important;max-width:100%!important;min-width:0!important}.section,.catalog.section{padding-left:14px!important;padding-right:14px!important}#catalogBrowse>.catalog-columns,.catalog-columns{display:grid!important;width:100%!important;max-width:100%!important;min-width:0!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;gap:16px!important}#catalogBrowse>.catalog-columns>.account-sidebar,#catalogBrowse>.catalog-columns>.catalog-toolbar,#catalogBrowse>.catalog-columns>.catalog-results,#catalogBrowse>.catalog-columns>.catalog-sidebars{grid-column:1!important;grid-row:auto!important;width:100%!important;min-width:0!important;max-width:100%!important;margin-left:0!important;margin-right:0!important}.catalog-sidebars{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:16px!important}.account-sidebar{position:static!important;top:auto!important;max-height:none!important;overflow:visible!important;margin-top:0!important}.discovery-entry-panel{width:100%!important;max-width:none!important}.catalog-results,.catalog-toolbar{min-width:0!important}body{overflow-x:hidden!important}}';"
            + "if(!document.getElementById('gega-android-reader-style')){var rs=document.createElement('style');rs.id='gega-android-reader-style';rs.textContent='@media screen and (max-width:760px){#accountSidebar{margin-top:16px!important}#readerInlineView.gega-mobile-reader{position:fixed!important;inset:0!important;z-index:2147483000!important;display:block!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:100vw!important;max-height:100vh!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#111318!important}#readerInlineView.gega-mobile-reader #readerFullscreenStage{display:flex!important;flex-direction:column!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;padding:12px 10px!important;gap:9px!important;overflow:hidden!important;background:#111318!important}#readerInlineView.gega-mobile-reader .reader-heading{padding:0 40px 0 2px!important}#readerInlineView.gega-mobile-reader .reader-heading h2{font-size:20px!important;line-height:1.35!important;color:#fff!important}#readerInlineView.gega-mobile-reader .reader-toolbar{gap:7px!important;padding:0 38px 0 0!important}#readerInlineView.gega-mobile-reader .reader-page-wrap{flex:1 1 auto!important;min-height:0!important;overflow:auto!important;overflow-x:auto!important;overflow-y:auto!important;justify-content:flex-start!important;align-items:flex-start!important;padding:5px!important;background:#fff!important;border:1px solid #454953!important;border-radius:6px!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important}#readerInlineView.gega-mobile-reader #readerCanvas{max-width:none!important;width:auto!important;height:auto!important;max-height:none!important;flex:none!important;display:block!important;margin:0 auto!important;object-fit:contain!important}#readerInlineView.gega-mobile-reader .epub-reader{flex:1 1 auto!important;min-height:0!important;overflow:hidden!important;background:#fff!important;border-radius:6px!important}#readerInlineView.gega-mobile-reader #epubViewer{height:100%!important;min-height:0!important;background:#fff!important;touch-action:pan-y!important}#readerInlineView.gega-mobile-reader #readerControls{flex:none!important;padding:2px 0 max(4px,env(safe-area-inset-bottom))!important;gap:8px!important}#readerInlineView.gega-mobile-reader #readerControls button{min-height:42px!important;padding:10px 12px!important}#readerInlineView.gega-mobile-reader #readerPageLabel{font-size:11px!important;color:#eee!important}}';head.appendChild(rs);}"
            + "function setReaderMode(){var r=document.getElementById('readerInlineView');if(!r)return;var on=!r.classList.contains('hidden');r.classList.toggle('gega-mobile-reader',on);if(window.GegaAndroid&&window.GegaAndroid.setReaderImmersive)window.GegaAndroid.setReaderImmersive(on);}"
            + "var readerView=document.getElementById('readerInlineView');if(readerView){setReaderMode();new MutationObserver(setReaderMode).observe(readerView,{attributes:true,attributeFilter:['class']});}"

            + "function bindSwipe(target){if(!target||target.__gegaSwipeBound)return;target.__gegaSwipeBound=true;var sx=0,sy=0,st=0;target.addEventListener('touchstart',function(e){if(!e.touches||e.touches.length!==1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();},{passive:true});target.addEventListener('touchend',function(e){if(!e.changedTouches||e.changedTouches.length!==1||!sx)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;var elapsed=Date.now()-st;sx=0;if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.25||elapsed>900)return;var active=document.querySelector('#readerInlineView:not(.hidden)');if(!active)return;var targetEl=e.target;if(targetEl&&targetEl.closest&&targetEl.closest('button,a,input,select,textarea'))return;var next=document.querySelector('#readerNext'),prev=document.querySelector('#readerPrev');if(dx<0){if(next&&!next.disabled)next.click();}else{if(prev&&!prev.disabled)prev.click();}},{passive:true});}"
            + "var stage=document.getElementById('readerFullscreenStage');if(stage)bindSwipe(stage);"
            + "var epub=document.getElementById('epubViewer');if(epub){var bindFrames=function(){epub.querySelectorAll('iframe').forEach(function(frame){try{var d=frame.contentDocument;if(d){bindSwipe(d);if(!d.getElementById('gega-reader-text-style')){var st=d.createElement('style');st.id='gega-reader-text-style';st.textContent='html,body{background:#fff!important;color:#202124!important;font-size:19px!important;line-height:1.8!important;-webkit-text-size-adjust:100%!important}body{padding:18px 17px!important}p{line-height:1.8!important;margin:0 0 1em!important}h1,h2,h3,h4{color:#17191d!important;line-height:1.4!important}';d.head.appendChild(st);}}}catch(e){}});};bindFrames();if(!epub.dataset.gegaObserver){epub.dataset.gegaObserver='1';new MutationObserver(bindFrames).observe(epub,{childList:true,subtree:true});}}"
            + "window.dispatchEvent(new Event('resize'));"
            + "})();";
        webView.evaluateJavascript(js, null);
    }

    private class ReaderBridge {
        @JavascriptInterface
        public void setReaderImmersive(boolean enabled) {
            runOnUiThread(() -> {
                if (readerImmersive == enabled) return;
                readerImmersive = enabled;
                if (bottomNav != null) bottomNav.setVisibility(enabled ? View.GONE : View.VISIBLE);
                View decor = getWindow().getDecorView();
                if (enabled) {
                    if (Build.VERSION.SDK_INT >= 30) {
                        WindowInsetsController controller = getWindow().getInsetsController();
                        if (controller != null) {
                            controller.setSystemBarsBehavior(
                                WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                            controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                        }
                    } else {
                        decor.setSystemUiVisibility(
                            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                | View.SYSTEM_UI_FLAG_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
                    }
                } else {
                    if (Build.VERSION.SDK_INT >= 30) {
                        WindowInsetsController controller = getWindow().getInsetsController();
                        if (controller != null) controller.show(
                            WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    } else {
                        decor.setSystemUiVisibility(
                            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
                    }
                }
                if (webView != null) webView.post(() -> webView.evaluateJavascript(
                    "window.dispatchEvent(new Event('resize'))", null));
            });
        }
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == 101 && fileCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            fileCallback.onReceiveValue(results);
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
