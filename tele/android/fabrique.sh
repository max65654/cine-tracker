#!/bin/bash
# Fabrique l'appli télé avec les outils officiels d'Android (déjà sur les machines de GitHub).   fabrique.sh <sortie.apk> [essai]
# « essai » = version qu'on peut inspecter, seulement pour le téléviseur simulé. La signature est faite sur place et jetée : l'appli n'est qu'une fenêtre sur le site, elle n'a pas à être mise à jour.
set -euo pipefail
S="$(realpath -m "$1")"; ESSAI="${2:-}"; cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$ANDROID_SDK_ROOT}"; BT="$SDK/build-tools/$(ls "$SDK/build-tools" | grep -E '^3[0-9.]+$' | sort -V | tail -1)"; P="$SDK/platforms/android-34/android.jar"
[ -f "$P" ] || P="$(ls "$SDK"/platforms/android-3[0-9]/android.jar | sort -V | tail -1)"; echo "outils : $BT ; $P"
T="$(mktemp -d)"; mkdir -p "$T/gen" "$T/c" "$(dirname "$S")"
"$BT/aapt2" compile --dir res -o "$T/res.zip"
"$BT/aapt2" link ${ESSAI:+--debug-mode} -I "$P" --manifest AndroidManifest.xml --java "$T/gen" -o "$T/a.apk" "$T/res.zip"
javac -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 -bootclasspath "$P" -d "$T/c" $(find src "$T/gen" -name '*.java')
"$BT/d8" --release --min-api 22 --lib "$P" --output "$T" $(find "$T/c" -name '*.class')
(cd "$T" && zip -q a.apk classes.dex); "$BT/zipalign" -f -p 4 "$T/a.apk" "$T/b.apk"
export MDP="$(openssl rand -hex 16)"; keytool -genkeypair -keystore "$T/cle.jks" -storepass "$MDP" -keypass "$MDP" -alias streamly -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Streamly' 2>/dev/null
"$BT/apksigner" sign --ks "$T/cle.jks" --ks-pass env:MDP --key-pass env:MDP --out "$S" "$T/b.apk"; rm -rf "$T" "$S.idsig"
"$BT/apksigner" verify --verbose "$S" | head -5; "$BT/aapt2" dump badging "$S" | grep -E "^package|launchable|sdkVersion|targetSdk|banner|leanback" | head; ls -l "$S"
