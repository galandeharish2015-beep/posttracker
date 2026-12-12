# PostTracker 3.8 — Multiple platforms per client

V3.8 includes all V3.7 changes. Read UPDATE-V3.7.md for the earlier feature details; use the V3.8 deployment instructions below.

- Add/Edit client now offers mobile-friendly checkboxes for Instagram, Facebook, YouTube, LinkedIn and Other. Select at least one, or any combination. Selected platforms appear on the client card and remain checked when editing.
- Existing clients with one platform are read automatically; on save the app stores the selected list (`platforms`) and retains the first selected platform in the legacy `platform` field. Existing client IDs, notes, Instagram URL, schedules and post history remain intact. No migration or data reset is required.
- The existing posting schedule, reminders, Post/Reel/Story logging and planner remain shared per client. This release does not add separate schedules, history or account links for each platform; Instagram remains the optional direct profile link.
- Firestore rules accept legacy single-platform documents and validate new lists for allowed values, uniqueness, size and compatibility with the legacy field. Use the updated UI for editing multiple platforms. Reload all older open web sessions after deploying; stale single-platform UI is not suitable for multi-platform editing.

## Deploy
Back up the existing repository and export test data. Extract and copy the `posttracker/` contents into your repository, preserving existing signing secrets, .git and Firebase configuration. Test first:

```sh
npm ci --prefix security-tests
node security-tests/ui.test.mjs
firebase emulators:exec --only firestore --project demo-posttracker-security "npm --prefix security-tests test"
node scripts/stage-hosting.cjs
```

Deploy updated rules and hosting together only after tests pass:

```sh
firebase deploy --only hosting,firestore:rules --project posttracker-6897a
```

Push to the existing GitHub repository and use the Build APKs workflow to build V3.8 (versionCode 38). Install the new APK with the existing signing key. Reload existing web sessions. V3.7 APK already has the external Instagram link handler; V3.8 contains the updated version metadata.

## Verification
Node module syntax and UI helper tests passed, including legacy platform reading, multi-platform rendering, preselected edit options, invalid selections and save wiring. New Firestore emulator tests are included but not executed here (Firebase CLI/emulator unavailable). No live Firebase deployment, APK build or device test performed.

## Acceptance checks
- Add a client with Instagram + Facebook + LinkedIn, save, reload and confirm all three on the card.
- Edit, remove Facebook and add YouTube; save and confirm the same client and historical posts remain.
- Attempt to save without selecting a platform; verify validation prevents save.
- Open an existing single-platform client and confirm its original platform is checked. Add a second and save.
- Verify multi-device sync and the V3.7 acceptance checklist.
