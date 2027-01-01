package game.tribemap.seven;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.WebResourceRequest;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class MapActivity extends Activity {
    private WebView game;
    private void fullscreen(){
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_FULLSCREEN|
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onWindowFocusChanged(boolean focused){
        super.onWindowFocusChanged(focused);
        if(focused) fullscreen();
    }
    @Override protected void onCreate(Bundle saved){
        super.onCreate(saved);
        fullscreen();
        FrameLayout host=new FrameLayout(this);
        host.setBackgroundColor(0xfffcf8f0);
        if(android.os.Build.VERSION.SDK_INT>=28){
            host.setOnApplyWindowInsetsListener((v,insets)->{
                android.view.DisplayCutout cut=insets.getDisplayCutout();
                if(cut!=null)v.setPadding(cut.getSafeInsetLeft(),cut.getSafeInsetTop(),cut.getSafeInsetRight(),cut.getSafeInsetBottom());
                else v.setPadding(0,0,0,0);
                return insets;
            });
        }
        setContentView(host);
        game=new WebView(this);
        host.addView(game,new FrameLayout.LayoutParams(-1,-1));
        game.setBackgroundColor(0xfffcf8f0);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        WebSettings settings=game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return true;}
        });
        try(InputStreamReader reader=new InputStreamReader(getAssets().open("index.html"), StandardCharsets.UTF_8)){
            StringBuilder data=new StringBuilder(3550000);
            char[] buf=new char[16384];
            int n;
            while((n=reader.read(buf))!=-1)data.append(buf,0,n);
            game.loadDataWithBaseURL("https://appassets.androidplatform.net/",data.toString(),"text/html","utf-8",null);
        } catch(IOException e){
            TextView error=new TextView(this);
            error.setText("지도 파일을 열 수 없습니다. 앱을 다시 설치해 주세요.");
            error.setGravity(android.view.Gravity.CENTER);
            setContentView(error);
        }
    }
    @Override public void onBackPressed(){
        if(game==null){moveTaskToBack(true);return;}
        game.evaluateJavascript("(function(){if(typeof ready==='undefined'||!ready)return false;if(panelName){hide();return true}if(bare){document.getElementById('return').click();return true}if(!view){command('continent');return true}return false})()",result->{
            if(!isFinishing()&&!"true".equals(result))moveTaskToBack(true);
        });
    }
    @Override protected void onResume(){super.onResume();if(game!=null)game.onResume();}
    @Override protected void onPause(){if(game!=null)game.onPause();super.onPause();}
    @Override protected void onDestroy(){
        if(game!=null){((ViewGroup)game.getParent()).removeView(game);game.destroy();game=null;}
        super.onDestroy();
    }
}
