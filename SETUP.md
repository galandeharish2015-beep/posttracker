> **Current release:** [UPDATE-V3.8.md](UPDATE-V3.8.md) covers multi-platform selection and current deployment.

> **Historical documentation:** V3.7 supersedes the old login, monthly targets, Android launcher and deployment details below. Follow [UPDATE-V3.7.md](UPDATE-V3.7.md) for the current update, tests and deployment.

# PostTracker Universal  (V3.1)
Each Google account owns its own clients, posts and plans. No demo data. The admin page lists account profiles and can disable or enable accounts; Firestore rules do not give admin access to users' private records. Firebase project owners with console access are outside these app-level rules.

## Deployment
1. Create a Firebase project and a web app; enable Google sign-in (Authentication) and create Firestore in production mode.
2. Paste the web config into `firebase-config.js`. Replace `YOUR_EMAIL@gmail.com` in **both** `firebase-config.js` and `firestore.rules` with your admin email.
3. Publish `firestore.rules` (Firebase Console, or `firebase deploy --only firestore:rules`).
4. Host over HTTPS (`firebase deploy --only hosting`). Add the hosting domain to Authentication -> Authorized domains.
5. `/` is for users, `/admin/` for the admin. Test with two different Google accounts before sharing.

## Install as an app
- **Android / Chrome / Edge / desktop:** open the site, then Settings -> "Install app" (or browser menu -> Install / Add to Home screen).
- **iPhone:** Safari -> Share -> Add to Home Screen.
- **APK:** see `apk/APK-BUILD.md`. Fill `.well-known/assetlinks.json` after generating the APK.

## What's new in V3.1
- Fixed: Reel and Story were always shown Overdue for clients with no Reel/Story target, which inflated Overdue counts, Today and Alerts. Reel/Story are tracked only when a monthly target > 0 is set. Post is always tracked.
- Admin can Disable/Enable an account. Rules enforce it server-side (disabled users cannot read or write their data) and users cannot change their own flag. **Republish the new firestore.rules.** Note that rules now read the profile doc to check `disabled`, which adds one Firestore read per request.
- Offline support: Firestore offline cache plus service worker (app opens without internet; changes sync when back online).
- PWA: manifest, icons, service worker, install button, alerts badge (also on the app icon where supported).
- Festival calendar: upcoming fixed-date days (this + next year) plus 2027 movable festivals (Holi, Diwali, Ganesh Chaturthi, Eid etc.). Movable dates are indicative; edit the `MOVABLE` list in `index.html` for later years.
- Also: unused admin imports removed; `.well-known` is now served by hosting.

## Behaviour notes
- Notifications are in-app due/overdue reminders, not background push or email.
- Monthly targets count logged posts by format and calendar month. One record per client, date and format. Publishing is manual; there is no social network integration.
- Upgrading from V2/V3: profiles with a `disabled` field now work. Existing data in the same Firebase project is kept.
- Login and live sync need real Firebase credentials and have not been tested against a deployed project; check cross-account read denial, login, plan creation, pause/resume, disable/enable and sync before launch.
