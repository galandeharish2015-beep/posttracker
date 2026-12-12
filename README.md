> **Current release:** [UPDATE-V3.8.md](UPDATE-V3.8.md) covers multi-platform selection and current deployment.

> **Historical documentation:** V3.7 supersedes the old login, monthly targets, Android launcher and deployment details below. Follow [UPDATE-V3.7.md](UPDATE-V3.7.md) for the current update, tests and deployment.

# PostTracker V3.1 — RozMate-style deployment

Original PostTracker web UI and functionality are retained. Added GitHub Pages **test** deployment and GitHub Actions Android launcher builds. No actual Firebase credentials are bundled. This package is source code, not an already built APK.

## 1. Firebase (required before login)
1. At https://console.firebase.google.com create a project on the Spark plan and register a Web app.
2. Copy the Firebase Web app configuration into `firebase-config.js`. Replace the `SUPER_ADMINS` placeholder with your actual administrator Gmail. Replace the same placeholder in `firestore.rules` (exact email, preferably lower case).
3. Authentication → Sign-in method → enable Google. Firestore Database → Create database → production mode; publish the supplied rules in the Rules tab.
4. Authentication → Settings → Authorized domains: add `YOURUSERNAME.github.io` for testing. Do not include a path. Test with two accounts; admin rules permit profiles, not private client records. Firebase project owners still have console access. Original local Firestore cache is retained; do not use on untrusted shared devices.

## 2. GitHub (same flow as RozMate)
1. Create an empty public repository called `posttracker` (a public repo makes the APK releases public). Do not add private keys or service account credentials. The Firebase Web configuration is public by design; Firestore security rules are essential.
2. Extract this ZIP and upload **all** files/folders, including `.github`. Git CLI is reliable for hidden files. From the extracted folder, run:
   ```sh
   git init
   git add .
   git commit -m "PostTracker V3.1 deployment"
   git branch -M main
   git remote add origin https://github.com/YOURUSERNAME/posttracker.git
   git push -u origin main
   ```
3. GitHub repository Settings → Pages → Source: GitHub Actions. Open Actions → Deploy website (test) → Run workflow, if the first push failed before Pages was enabled.
4. Open `https://YOURUSERNAME.github.io/posttracker/` and `/admin/`. Sign in, test that newly registered users have blank private workspaces, and test the admin disable/enable function.
5. Settings → Secrets and variables → Actions → Variables → New repository variable: `APP_URL` = `https://YOURUSERNAME.github.io/posttracker` (no trailing slash). If omitted the build derives the project URL from your repo. For a production Firebase-hosted web site set `APP_URL` to its URL instead.

## 3. Android APKs
1. Actions → Build APKs → Run workflow → main.
2. When successful, open Releases → latest build (pre-release) → Assets. Download `PostTracker-user.apk` and `PostTracker-admin.apk`. Alternatively download the workflow artifact.
3. Install on Android after allowing installation from the relevant source. The APK opens the hosted web app in a browser Custom Tab, not an embedded WebView; a browser toolbar can remain visible. Both launchers share the browser's Google session if they use the same browser and origin. The admin is protected by Firestore rules, not by the APK itself. Internet is required for first login.
4. Debug builds are test-only. For stable updates, set the same four GitHub Actions secrets before building: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Generate and back up your own release keystore privately; never commit it. Keep the same key and package IDs. Increase versionCode in `android/app/build.gradle` for new releases. Debug keys may differ across runners; uninstall the debug app if a later build has a different signer.

## 4. Production hosting
GitHub Pages is for this test workflow, not commercial SaaS hosting. For real rollout, use Firebase Hosting (see SETUP.md) and set APP_URL to the Firebase HTTPS address. Redeploy only web files; the web launcher updates with the hosted content. The original `apk/APK-BUILD.md` describes a separate verified TWA path if a full-screen experience is required. A verified TWA needs Digital Asset Links at the domain root, not a GitHub Pages repo subdirectory. The included APK workflow deliberately uses browser Custom Tabs to avoid assuming domain verification.
## Deployment Update V3.2

- Firebase configuration completed.
- Super Admin configured.
- GitHub Pages deployment: main branch / (root).
- Firebase Firestore security rules configured.

## Verification status
The original ZIP was extracted and the new files were statically inspected. GitHub Actions/Android compilation, Firebase authentication, database rules and on-device login must be tested in the actual repository/project. No remote deployment has been performed.
