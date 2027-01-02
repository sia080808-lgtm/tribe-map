package game.tribemap.seven;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.regex.*;
import org.json.*;

// The repository supplies version numbers only. Never open a URL returned by the index.
final class ReleaseIndex {
    static final String REPO="sia080808-lgtm/tribe-map";
    static final String API="https://api.github.com/repos/"+REPO;
    static final Pattern APK=Pattern.compile("TribeMap-((?:0|[1-9][0-9]{0,4})[.](?:0|[1-9][0-9]{0,4})[.](?:0|[1-9][0-9]{0,4}))[.]apk");
    final String version, url;
    private ReleaseIndex(String version,String sha) {
        this.version=version;
        url="https://raw.githubusercontent.com/"+REPO+"/"+sha+"/downloads/TribeMap-"+version+".apk";
    }
    static int compare(String a,String b){
        String[] left=a.split("[.]"),right=b.split("[.]");
        for(int i=0;i<3;i++){
            int diff=Integer.parseInt(left[i])-Integer.parseInt(right[i]);
            if(diff!=0)return diff;
        }
        return 0;
    }
    static String head(JSONArray log) throws JSONException {
        String sha=log.getJSONObject(0).getString("sha");
        if(!sha.matches("[0-9a-f]{40}"))throw new JSONException("Invalid revision");
        return sha;
    }
    static ReleaseIndex newest(String sha,JSONArray files) throws JSONException {
        if(!sha.matches("[0-9a-f]{40}")||files.length()>=1000)throw new JSONException("Incomplete index");
        ReleaseIndex best=null;
        for(int i=0;i<files.length();i++){
            JSONObject file=files.getJSONObject(i);
            String name=file.optString("name");
            Matcher m=APK.matcher(name);
            if(!m.matches()||!"file".equals(file.optString("type"))||!("downloads/"+name).equals(file.optString("path"))||file.optLong("size")<1)continue;
            if(compare(m.group(1),"0.39.0")<0)continue;
            if(best==null||compare(m.group(1),best.version)>0)best=new ReleaseIndex(m.group(1),sha);
        }
        if(best==null)throw new JSONException("No compatible release");
        return best;
    }
    static ReleaseIndex fetch() throws IOException, JSONException {
        String sha=head(get("/commits?sha=codex%2Fphase1-seven&path=downloads&per_page=1"));
        return newest(sha,get("/contents/downloads?ref="+sha));
    }
    private static JSONArray get(String path) throws IOException, JSONException {
        HttpURLConnection c=(HttpURLConnection)new URL(API+path).openConnection();
        try{
            c.setConnectTimeout(6000); c.setReadTimeout(8000); c.setUseCaches(false);
            c.setInstanceFollowRedirects(false); c.setRequestProperty("User-Agent","TribeMap-Android");
            c.setRequestProperty("Accept","application/vnd.github+json");
            if(c.getResponseCode()!=200)throw new IOException("Update unavailable");
            try(InputStream in=c.getInputStream(); ByteArrayOutputStream buffer=new ByteArrayOutputStream()){
                byte[] bytes=new byte[8192];int n;
                while((n=in.read(bytes))!=-1){
                    if(buffer.size()+n>2097152)throw new IOException("Oversize response");
                    buffer.write(bytes,0,n);
                }
                return new JSONArray(new String(buffer.toByteArray(),StandardCharsets.UTF_8));
            }
        }finally{c.disconnect();}
    }
}
