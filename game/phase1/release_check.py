"""Checks for in-place Android upgrades. Only the public certificate is pinned."""
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ANDROID = HERE.parent / "android"
NS = "{http://schemas.android.com/apk/res/android}"
APP = "game.tribemap.spring"
ACTIVITY = "game.tribemap.seven.MapActivity"
CERT = "7952845feabcdcc2bd5b54685dfaae037dd47624ca29a1343465220b8364192c"
NAME = "밀밭과 왕관"
ORIGIN = "https://appassets.androidplatform.net/"
SAVE = "tribemap.realms04"

def check(condition, reason):
    if not condition:
        raise SystemExit("Release blocked: " + reason)

def version(value):
    check(re.fullmatch(r"(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}",value), "invalid version")
    return tuple(int(part) for part in value.split("."))

def source():
    manifest = ET.parse(ANDROID / "AndroidManifest.xml").getroot()
    name = manifest.get(NS+"versionName")
    version(name)
    check(manifest.get("package")==APP, "wrong application ID")
    check(manifest.find("application").get(NS+"label")==NAME, "changed app name")
    for key in ("icon","roundIcon"):
        check(manifest.find("application").get(NS+key)=="@mipmap/wheat_crown", "incorrect launcher artwork")
    check(manifest.find("application/activity").get(NS+"name")==ACTIVITY, "changed launcher")
    check('loadDataWithBaseURL("'+ORIGIN+'"' in (ANDROID/"MapActivity.java").read_text(), "WebView origin changed")
    ui=(HERE/"js/ui.js").read_text()
    check("const saveKey='"+SAVE+"'" in ui, "save key changed")
    updates=(HERE/"js/updates.js").read_text()
    check("const installed41='"+name+"'" in updates and "<h3>"+NAME+"</h3>" in updates, "update page mismatch")
    return name,int(manifest.get(NS+"versionCode"))

def metadata(bt, apk, signed):
    dump=subprocess.check_output([bt/"aapt2","dump","badging",apk],text=True)
    record=re.search(r"^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'",dump,re.M)
    check(record and record[1]==APP, "wrong APK application ID")
    check("launchable-activity: name='"+ACTIVITY+"'" in dump, "changed APK launcher")
    if signed:
        result=subprocess.check_output([bt/"apksigner","verify","--verbose","--print-certs",apk],text=True)
        check(re.findall(r"Signer #\d+ certificate SHA-256 digest: ([0-9a-f]+)",result)==[CERT], "wrong signing certificate")
    return record[3],int(record[2]),dump

def main(mode,*args):
    name,code=source()
    if mode=="source":
        print(name)
        return
    bt=Path(args[0])
    if mode=="previous":
        old_name,old_code,_=metadata(bt,Path(args[1]),True)
        check(version(name)>version(old_name) and code>old_code and code>52, "version must exceed the previous release")
        print(f"Previous release verified: {old_name} ({old_code})")
        return
    check(mode in {"unsigned","signed"}, "unknown check")
    apk=Path(args[1])
    actual,number,dump=metadata(bt,apk,mode=="signed")
    check((name,code)==(actual,number), "APK version mismatch")
    check("application-label:'"+NAME+"'" in dump, "wrong launcher name")
    with zipfile.ZipFile(apk) as z:
        check("res/drawable/wheat_mark.xml" in z.namelist(), "missing wheat and crown vector")
        check(z.read("assets/leaf.webp")== (HERE/"brand/leaf.webp").read_bytes(), "wrong launch artwork")
        check(z.read("assets/index.html")== (HERE/"index.html").read_bytes(), "wrong game assets")
    if mode=="signed":
        check(apk.name=="TribeMap-"+name+".apk", "incorrect filename")
    print(mode,APP,NAME,name,code)

if __name__=="__main__":
    main(*sys.argv[1:])
