# PostTracker Universal
No preloaded clients or demo records. Each Google account owns its own clients and posts. Admin can list account profiles only; Firestore rules do not grant admin access to other users' private records. Firebase project owners with console privileges are outside these app-level rules.

## Deployment
1. Create a Firebase project and web app; enable Google Authentication and create Firestore in production mode.
2. Copy the web configuration into firebase-config.js. Replace YOUR_EMAIL@gmail.com in both firebase-config.js and firestore.rules with your admin email.
3. Publish firestore.rules in Firebase Console or deploy using Firebase CLI.
4. Host this folder over HTTPS. Add the hosting domain to Firebase Authentication authorized domains.
5. Open / for users and /admin/ for the admin. Test with two distinct Google accounts before sharing.

Existing v2 deployments may contain a disabled field in profile documents; use a fresh Firebase project for a clean launch. Login and live database sync require real Firebase credentials and have not been tested against a deployed project.

## V3 notes
- New accounts start with no clients, posts or plans. Existing accounts in the same Firebase project retain their data.
- Deploy the updated rules before using the planner. The admin web account can list registration profiles only; private subcollections are owner-only. Firebase project owners and privileged server credentials are outside these rules.
- Notifications are in-app due/overdue reminders, not background push or email. Festival calendar includes fixed-date occasions; movable festivals can be added manually in Planner.
- Monthly targets count logged posts by format and local calendar month. One record per client, date and format. Publishing is manual, not a social-network integration.
- Test with two Google accounts and the admin account before public launch. Verify cross-account reads are denied, login, plan creation, pause/resume, and synchronization.
