# PostTracker 3.7 — Multi-device update

## Changes
- Client app uses persistent Firebase Auth (IndexedDB with local-storage fallback). The same verified Google UID may access its workspace concurrently from multiple devices. Sign out affects the current device/browser profile only; no remote user session document is closed. A temporary offline event hides the workspace, retains the local login, and reconnects when online. Internet is still required for workspace access. Sign-in can be required again if storage is cleared, Firebase credentials are revoked, or an administrator disables/re-enables an account.
- Admin app keeps its existing separate, in-memory single-session policy and disable/enable controls. Firestore continues to enforce verified Google identity, ownership, account disable and auth-time revocation. Legacy `activeSessions` documents are no longer used; no server data is deleted.
- Removed monthly target/per-format frequency UI and target progress bars. The main posting frequency and schedule start remain. Post reminders continue to use that schedule; Reel and Story remain manually loggable from the cards, calendar and planner but no longer create their own recurring alerts. Old target/interval fields remain in existing documents for compatibility and are ignored.
- Optional Instagram profile link in Add/Edit client. Supports normal Instagram profile URLs and strips query parameters. Open Instagram appears on the client card and in the edit dialog (tap client name or Edit). Browser opens a new tab; Android 3.7 passes the validated profile URL to Android's external app/browser resolver. The existing native bridge remains origin-restricted. No Instagram publishing or API integration is added.
- Client name and Edit open existing details. Save updates the same Firestore document (no duplicate). Pause state and historical logs remain. Delete is soft-delete; restore from Settings. Notes remain editable and are also visible on cards.

## Deploy to the existing project
1. Back up source and export test workspace data before changes. Use a test branch and test Firebase project/emulator before live deployment. Keep existing package IDs, Firebase project and signing key. Do not replace your repository's `.git` folder or signing secrets.
2. Extract ZIP and copy its `posttracker/` contents to the existing repository. Dependencies, generated Firebase caches and debug logs have been excluded from this ZIP. Restore test dependencies with `npm ci --prefix security-tests`.
3. From the project root, run:
   ```sh
   node security-tests/ui.test.mjs
   firebase emulators:exec --only firestore --project demo-posttracker-security "npm --prefix security-tests test"
   node scripts/stage-hosting.cjs
   ```
   Stop if tests fail. The rules test uses a disposable emulator project, not live data.
4. When validated, deploy hosting and Firestore rules together to the configured project:
   ```sh
   firebase deploy --only hosting,firestore:rules --project posttracker-6897a
   ```
   Existing user app pages must reload to use the new rules. Users may need to sign in once on each device after this upgrade because V3.6 used memory-only authentication.
5. Push the updated files to your existing GitHub repository and run the Build APKs workflow. Download `PostTracker-user.apk` from the new V3.7 build. Install over V3.6 with the same signing key (versionCode 37). Android V3.6 blocks external URLs; install V3.7 to use Open Instagram from the APK. The admin APK is rebuilt by the same workflow but its login behavior is unchanged.

## Verification status
Local Node syntax checks and UI helper tests passed. Firestore emulator tests are included and updated, but not run here (Firebase CLI/emulator unavailable). No live Firebase deployment, Android APK build, signing, or physical-device test was performed.

## Device acceptance checklist
- Sign in to the same Gmail on phone A and phone B. Both should remain active. Add/edit a client on A and verify it appears on B. Repeat in the reverse direction.
- Close/reopen or restart both phones; verify login is restored. Sign out of A and verify B remains active. Disconnect/reconnect A; verify no new login is required if previously signed in.
- Add client with and without Instagram URL; verify valid profile opens externally and invalid host fails. Edit name, notes, link and schedule; verify one client remains and old post history is intact. Soft-delete and restore.
- Verify separate Gmail cannot see the first user's data. Disable the first Gmail in admin and verify both devices lose access; enable and sign in again. Verify admin access controls.
- Test web and V3.7 APK on Android with Instagram installed and without Instagram (browser fallback).
