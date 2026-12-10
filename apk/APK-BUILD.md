# PostTracker APK (Android app)

The APK has to be a **Trusted Web Activity (TWA)**, not a plain WebView app. Google sign-in is blocked inside WebViews, but works in a TWA because it runs in Chrome.
A TWA wraps your **hosted HTTPS site**, so deploy to Firebase Hosting first (see ../SETUP.md). An APK cannot be built before that, because it needs your real domain.

## Easiest: PWABuilder (no coding, no Android Studio)
1. Deploy the site and open `https://YOUR-PROJECT.web.app` once in Chrome (so the service worker installs).
2. Go to https://www.pwabuilder.com, paste your URL, press Start. It should show the manifest and service worker as passing.
3. Package for stores -> Android -> set Package ID (example `com.yourname.posttracker`), keep "Signing key: Create new", Generate.
4. Download the zip. It has the `.apk` (to install directly), the `.aab` (for Play Store), `signing.keystore` + `signing-key-info.txt` and **assetlinks.json**. KEEP the keystore and password safe; you need the same key for every update.
5. Open `assetlinks.json` from that zip, and copy its `sha256_cert_fingerprints` value into `.well-known/assetlinks.json` in this project. Make sure `package_name` matches too.
6. Run `firebase deploy --only hosting`. Check `https://YOUR-PROJECT.web.app/.well-known/assetlinks.json` opens. Without this step the app shows a browser address bar at the top.
7. Copy the `.apk` to your phone, allow "Install unknown apps", install.

## Alternative: Bubblewrap CLI (needs JDK 17 + Android SDK)
1. Edit `apk/twa-manifest.json`: replace every YOUR-PROJECT with your Firebase Hosting host and set packageId.
2. `npm i -g @bubblewrap/cli`
3. `bubblewrap init --manifest=https://YOUR-PROJECT.web.app/manifest.json` (or use the file here), then `bubblewrap build`
4. Run `bubblewrap fingerprint` / use the SHA-256 of the generated key in `.well-known/assetlinks.json`, deploy, install `app-release-signed.apk`.

## Notes
- If you upload to Play Store with Play App Signing, use the SHA-256 shown in Play Console (App integrity), in `assetlinks.json`.
- Add the Firebase Hosting domain to Firebase Authentication -> Authorized domains (also for the APK).
- To update the app content you only redeploy the website; the APK needn't be rebuilt.
