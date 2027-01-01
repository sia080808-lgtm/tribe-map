#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
root="$PWD"
bt="${BUILD_TOOLS:-${ANDROID_SDK_ROOT:-}/build-tools/35.0.0}"
sdk="${ANDROID_JAR:-${ANDROID_SDK_ROOT:-}/platforms/android-35/android.jar}"
test -x "$bt/aapt2" && test -f "$sdk" || { echo 'Set ANDROID_SDK_ROOT or BUILD_TOOLS and ANDROID_JAR'; exit 1; }
node pack.cjs --check
mkdir -p out
tmp="$(mktemp -d "$root/out/build.XXXXXX")"
trap 'rm -rf -- "$tmp"' EXIT
cd "$tmp"
mkdir classes dex assets
sed 's/versionCode="3"/versionCode="39"/; s/versionName="0.3.0"/versionName="0.30.3"/' "$root/../android/AndroidManifest.xml" > AndroidManifest.xml
# Default to the side-by-side edition. Original requires the original signing identity.
if [ "${APP_VARIANT:-meadow}" = meadow ]; then
 sed -i 's/package="game.tribemap.seven"/package="game.tribemap.meadow"/;s/name=".MapActivity"/name="game.tribemap.seven.MapActivity"/;s/label="트라이브 맵"/label="트라이브 맵 · 목장"/' AndroidManifest.xml
fi
cp "$root/index.html" assets/index.html
"$bt/aapt2" compile --dir "$root/../android/res" -o compiled.zip
"$bt/aapt2" link -I "$sdk" --manifest "$tmp/AndroidManifest.xml" -A assets -o base.apk compiled.zip
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -classpath "$sdk" -d classes "$root/../android/MapActivity.java"
"$bt/d8" --min-api 26 --lib "$sdk" --output dex classes/game/tribemap/seven/*.class
python3 - <<'PY'
import zipfile
with zipfile.ZipFile('base.apk','a') as z:z.write("dex/classes.dex","classes.dex")
PY
"$bt/zipalign" -f -p 4 base.apk aligned.apk
"$bt/zipalign" -c -p 4 aligned.apk
unzip -p aligned.apk assets/index.html | cmp - "$root/index.html"
cp aligned.apk "$root/out/TribeMap-0.30.3-unsigned.apk"
echo "Created out/TribeMap-0.30.3-unsigned.apk"
