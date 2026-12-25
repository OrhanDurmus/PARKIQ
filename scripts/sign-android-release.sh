#!/usr/bin/env bash
set -euo pipefail
umask 077
export LC_ALL=C
export JAVA_TOOL_OPTIONS="-Duser.language=en -Duser.country=US"
[[ "${ROTAPARK_ANDROID_PROFILE:-}" == release ]] || { echo 'Release profile required'; exit 1; }
node scripts/android-release-preflight.cjs
for v in RP_UPLOAD_KEYSTORE_B64 RP_UPLOAD_STORE_PASSWORD RP_UPLOAD_KEY_PASSWORD RP_UPLOAD_KEY_ALIAS RP_UPLOAD_CERT_SHA256; do
  [[ -n "${!v:-}" ]] || { echo "Missing signing configuration: $v"; exit 1; }
done
expected="$(printf '%s' "$RP_UPLOAD_CERT_SHA256" | tr -d ':' | tr '[:lower:]' '[:upper:]')"
[[ "$expected" =~ ^[A-F0-9]{64}$ ]] || { echo 'Invalid upload certificate fingerprint'; exit 1; }
work="$(mktemp -d)"
trap 'rm -rf -- "$work"' EXIT
printf '%s' "$RP_UPLOAD_KEYSTORE_B64" | base64 --decode > "$work/upload.p12"
unset RP_UPLOAD_KEYSTORE_B64
keytool -exportcert -keystore "$work/upload.p12" -storetype PKCS12 -storepass:env RP_UPLOAD_STORE_PASSWORD -alias "$RP_UPLOAD_KEY_ALIAS" -file "$work/cert.der" >/dev/null
actual="$(sha256sum "$work/cert.der" | cut -d' ' -f1 | tr '[:lower:]' '[:upper:]')"
[[ "$actual" == "$expected" ]] || { echo 'Upload certificate does not match approved fingerprint'; exit 1; }
input=android/app/build/outputs/bundle/release/app-release.aab
[[ -s "$input" ]] || { echo 'Missing release bundle'; exit 1; }
unzip -Z1 "$input" > "$work/entries"
if grep -Eiq '^META-INF/[^/]+\.(SF|RSA|DSA|EC)$' "$work/entries"; then echo 'Input must be unsigned'; exit 1; fi
jarsigner -keystore "$work/upload.p12" -storetype PKCS12 -storepass:env RP_UPLOAD_STORE_PASSWORD -keypass:env RP_UPLOAD_KEY_PASSWORD -signedjar "$work/signed.aab" "$input" "$RP_UPLOAD_KEY_ALIAS"
jarsigner -verify -verbose "$work/signed.aab" > "$work/verify"
grep -Fq 'jar verified.' "$work/verify"
if grep -Eiq 'unsigned entries|jar is unsigned|treated as unsigned' "$work/verify"; then echo 'Incomplete bundle signature'; exit 1; fi
keytool -printcert -jarfile "$work/signed.aab" > "$work/signed-cert"
actual="$(awk '/SHA256:/{print $2;exit}' "$work/signed-cert" | tr -d ':' | tr '[:lower:]' '[:upper:]')"
[[ "$actual" == "$expected" ]] || { echo 'Signed bundle certificate mismatch'; exit 1; }
mkdir -p release-output
mv "$work/signed.aab" release-output/rotapark-release.aab
(cd release-output && sha256sum rotapark-release.aab > rotapark-release.aab.sha256)
git rev-parse HEAD > release-output/source-commit.txt
