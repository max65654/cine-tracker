#!/bin/bash
# Ouvre l'appli dans un téléviseur Android simulé et la pilote à la télécommande.   essaie.sh <appli.apk> <dossier des images>
set -uo pipefail
APK="$1"; D="$2"; mkdir -p "$D"; N=app.streamly.tele
photo() { adb exec-out screencap -p > "$D/$1.png"; echo "photo $1 : $(stat -c %s "$D/$1.png") octets"; }
devant() { adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | tr -d '\r'; }
timeout 150 adb wait-for-device || { echo "le téléviseur ne démarre pas"; exit 1; }; for i in $(seq 90); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done
adb shell getprop ro.build.version.release; adb shell wm size; adb shell wm density; adb shell dumpsys package com.google.android.webview com.android.webview | grep -m2 versionName
adb install -r "$APK"; echo "rangée des applis télé : $(adb shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LEANBACK_LAUNCHER $N | tail -1)"
sleep 45; adb logcat -c; adb shell am start -W -n $N/.Ecran | grep -E 'Status|TotalTime'; sleep 4; photo 1-depart; sleep 35; echo "devant : $(devant)"
adb logcat -d | grep -E 'ActivityManager|ActivityTaskManager|lowmemorykiller|lmkd' | grep -iE 'streamly|webview|sandboxed' | tail -12 | cut -c1-260
devant | grep -q $N || { echo 'on la remet devant'; adb shell am start -W -n $N/.Ecran | grep -E 'Status|LaunchState'; sleep 20; echo "devant : $(devant)"; }
photo 2-ouverte; adb shell dumpsys meminfo $N | grep -E 'TOTAL PSS|TOTAL RSS' | head -2
adb shell input keyevent DPAD_DOWN; sleep 2; photo 3-bas; adb shell input keyevent DPAD_DOWN; sleep 1; adb shell input keyevent DPAD_UP; sleep 1; adb shell input keyevent DPAD_CENTER; sleep 4; photo 4-ok; echo "clavier : $(adb shell dumpsys input_method | grep -m1 -o 'mInputShown=[a-z]*')"
adb shell input text essai; sleep 2; photo 5-ecrit; adb shell input keyevent BACK; sleep 2; echo "clavier après Retour : $(adb shell dumpsys input_method | grep -m1 -o 'mInputShown=[a-z]*')"
if [ -f "$(dirname "$0")/page.mjs" ]; then S="$(adb shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -1 | tr -d '\r')"; echo "inspection : $S"; [ -n "$S" ] && adb forward tcp:9333 localabstract:$S && node "$(dirname "$0")/page.mjs" 9333 "$D"; fi
echo '--- messages de la page'; adb logcat -d -s chromium:V AndroidRuntime:E | grep -E 'CONSOLE|AndroidRuntime' | tail -30 | cut -c1-420
for i in 1 2 3 4 5; do adb shell input keyevent BACK; sleep 2; done; photo 6-quittee; echo "après Retour : $(devant)"; adb logcat -d -s AndroidRuntime:E | tail -20
