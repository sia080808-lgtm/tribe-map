#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $# == 2 ]] || { echo 'Usage: bash release.sh PREVIOUS_APK PRIVATE_KEY_DIRECTORY' >&2; exit 1; }
old=$(realpath "$1")
keydir=$(realpath "$2")
cd "$(dirname "$0")"
[[ -r "$keydir/spring.p12" && -r "$keydir/spring.pass" ]] || { echo 'Existing key required. No replacement generated.' >&2; exit 1; }
bt="${BUILD_TOOLS:-${ANDROID_SDK_ROOT:-}/build-tools/35.0.0}"
python3 release_check.py previous "$bt" "$old"
version=$(python3 release_check.py source)
bash build.sh
tmp=$(mktemp -d "$PWD/out/sign.XXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
name="TribeMap-$version.apk"
"$bt/apksigner" sign --ks "$keydir/spring.p12" --ks-pass "file:$keydir/spring.pass" --v4-signing-enabled false --out "$tmp/$name" "out/TribeMap-$version-unsigned.apk"
python3 release_check.py signed "$bt" "$tmp/$name"
mv "$tmp/$name" "out/$name"
echo "Verified out/$name"
