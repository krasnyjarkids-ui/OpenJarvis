#!/usr/bin/env bash
# First-time deployment of JARVIS Mobile to Chatium. No overwrite/delete.
set -euo pipefail
set +x
: "${CHATIUM_TOKEN:?Set CHATIUM_TOKEN in a protected environment}"
umask 077
source_ref=c3c3ce06c63308190ff053ddb7088f2d484d41d7
base="https://lavrov-miha.chatium.ru"
raw="https://raw.githubusercontent.com/krasnyjarkids-ui/OpenJarvis/$source_ref"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
# Fail closed on non-HTTPS, non-success HTTP responses, or missing API success.
api() {
  curl --proto '=https' --tlsv1.2 --fail --silent --show-error --max-time 60 \
    -H "Cookie: apiToken=$CHATIUM_TOKEN" -H "Content-Type: application/json" "$@"
}
api "$base/s/entity/get-tree" > "$tmp/tree.json"
jq -e '.success == true' "$tmp/tree.json" >/dev/null || { echo "Chatium authorization failed"; exit 1; }
# Never log the account's file tree, token, or API response body.
for name in style.css app.js icon.svg manifest.webmanifest sw.js index.html; do
  curl --proto '=https' --tlsv1.2 --fail --silent --show-error --max-time 60 "$raw/$name" > "$tmp/$name"
  jq -n --arg path "jarvis/$name" --rawfile source "$tmp/$name" \
    '{path:$path,source:$source,checksum:"",overwrite:false}' > "$tmp/payload.json"
  api -X POST --data-binary @"$tmp/payload.json" "$base/s/entity/update-code" > "$tmp/result.json"
  jq -e '.success == true and ((.buildStatus // "Success") == "Success")' "$tmp/result.json" >/dev/null || {
    echo "Chatium rejected jarvis/$name. No forced overwrite. Check for an existing file or unsupported extension."; exit 1;
  }
  echo "Uploaded jarvis/$name"
done
echo "Upload complete. Verify https://lavrov-miha.chatium.ru/jarvis/index.html on iPhone."
