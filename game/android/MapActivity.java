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
    private View firstPage;
    private int cutL,cutR,cutT,cutB;
    private void sendInsets(){
        if(game==null)return;
        game.evaluateJavascript("if(window.fitInsets)fitInsets("+cutL+","+cutR+","+cutT+","+cutB+")",null);
    }
    // Render the same plate as the WebView, before Chromium starts or the save is read.
    private View firstFrame(){
        android.graphics.Bitmap plate=null;
        try(InputStream stream=getAssets().open("leaf.webp")){
            plate=android.graphics.BitmapFactory.decodeStream(stream);
        }catch(IOException ignored){}
        final android.graphics.Bitmap sheet=plate;
        return new View(this){
            final android.graphics.Paint ink=new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG);
            @Override protected void onDraw(android.graphics.Canvas canvas){
                canvas.drawColor(0xff69050a);
                if(sheet==null)return;
                float w=getWidth(),h=getHeight(),scale=Math.min(w/1254f,h/580f);
                float bottom=Math.max(h,(h+627*scale)*.5f);
                canvas.drawBitmap(sheet,null,new android.graphics.RectF(w-1600*scale,bottom-1000*scale,w,bottom),ink);
            }
        };
    }
    private void releaseFirstPage(){
        if(firstPage!=null){
            ((ViewGroup)firstPage.getParent()).removeView(firstPage);
            firstPage=null;
        }
    }
    private String installed;
    private ReleaseIndex newer;
    private boolean checking;
    private void displayUpdate(String state,String latest){
        if(game!=null&&!isFinishing())game.evaluateJavascript("window.tribeUpdateResult("+org.json.JSONObject.quote(state)+","+org.json.JSONObject.quote(latest)+")",null);
    }
    public final class Updates {
        @android.webkit.JavascriptInterface public void coverReady(){
            runOnUiThread(()->{
                if(game==null||isFinishing())return;
                sendInsets();
                if(firstPage!=null)game.postVisualStateCallback(1,new WebView.VisualStateCallback(){
                    @Override public void onComplete(long id){releaseFirstPage();}
                });
            });
        }
        @android.webkit.JavascriptInterface public void check(){
            runOnUiThread(()->{
                if(checking||game==null||isFinishing())return;
                checking=true;newer=null;
                new Thread(()->{
                    try{
                        final ReleaseIndex next=ReleaseIndex.fetch();
                        runOnUiThread(()->{
                            checking=false;
                            newer=ReleaseIndex.compare(next.version,installed)>0?next:null;
                            displayUpdate(newer==null?"current":"ready",next.version);
                        });
                    }catch(Exception unavailable){
                        runOnUiThread(()->{checking=false;displayUpdate("offline","");});
                    }
                },"TribeMapCheck").start();
            });
        }
        @android.webkit.JavascriptInterface public void download(){
            runOnUiThread(()->{
                if(game==null||isFinishing()||newer==null)return;
                try{
                    android.content.Intent link=new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(newer.url));
                    link.addCategory(android.content.Intent.CATEGORY_BROWSABLE);
                    startActivity(link);displayUpdate("opened",newer.version);
                }catch(RuntimeException noHandler){displayUpdate("browser",newer.version);}
            });
        }
    }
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
        host.setBackgroundColor(0xff69050a);
        if(android.os.Build.VERSION.SDK_INT>=28){
            WindowManager.LayoutParams lp=getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode=android.os.Build.VERSION.SDK_INT>=30?
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS:
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
            // Terrain goes behind the camera. Only interactive controls take safe insets.
            host.setOnApplyWindowInsetsListener((v,insets)->{
                android.view.DisplayCutout cut=insets.getDisplayCutout();
                cutL=cut==null?0:cut.getSafeInsetLeft();
                cutR=cut==null?0:cut.getSafeInsetRight();
                cutT=cut==null?0:cut.getSafeInsetTop();
                cutB=cut==null?0:cut.getSafeInsetBottom();
                sendInsets();
                return insets;
            });
        }
        firstPage=firstFrame();
        host.addView(firstPage,new FrameLayout.LayoutParams(-1,-1));
        setContentView(host);
        host.postOnAnimation(()->host.postOnAnimation(()->{
            if(!isFinishing()&&!isDestroyed())loadGame(host);
        }));
    }
    private void loadGame(FrameLayout host){
        game=new WebView(this);
        host.addView(game,0,new FrameLayout.LayoutParams(-1,-1));
        game.setBackgroundColor(0xff69050a);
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
        // Only the packaged document can access these parameterless calls.
        // Keep all WebView networking, file access and navigation blocked.
        if("game.tribemap.spring".equals(getPackageName())){
            try{
                installed=getPackageManager().getPackageInfo(getPackageName(),0).versionName;
                game.addJavascriptInterface(new Updates(),"TribeUpdates");
            }catch(android.content.pm.PackageManager.NameNotFoundException ignored){}
        }
        game.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView v,String url){
                sendInsets();
                // If a vendor WebView skips its visual callback, do not strand the user.
                v.postDelayed(()->releaseFirstPage(),1600);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return true;}
        });
        try(InputStreamReader reader=new InputStreamReader(getAssets().open("index.html"), StandardCharsets.UTF_8)){
            StringBuilder data=new StringBuilder(3550000);
            char[] buf=new char[16384];
            int n;
            while((n=reader.read(buf))!=-1)data.append(buf,0,n);
            game.loadDataWithBaseURL("https://appassets.androidplatform.net/",data.toString(),"text/html","utf-8",null);
        } catch(IOException e){
            releaseFirstPage();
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
        releaseFirstPage();
        if(game!=null){((ViewGroup)game.getParent()).removeView(game);game.destroy();game=null;}
        super.onDestroy();
    }
}
