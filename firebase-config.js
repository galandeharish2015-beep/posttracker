import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
// 1) Paste your Firebase web-app config here (see SETUP.md)
const firebaseConfig={apiKey:"PASTE_API_KEY",authDomain:"PASTE_PROJECT.firebaseapp.com",projectId:"PASTE_PROJECT_ID",appId:"PASTE_APP_ID"};
// 2) Super admin Gmail(s). Must ALSO be written in firestore.rules
export const SUPER_ADMINS=["YOUR_EMAIL@gmail.com"];
export const configured=!firebaseConfig.apiKey.startsWith("PASTE");
const app=initializeApp(configured?firebaseConfig:{apiKey:"x",projectId:"x",appId:"x"});
export const auth=getAuth(app);
// Offline cache: data stays available without internet and syncs when back online
let _db;try{_db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}catch(e){_db=initializeFirestore(app,{})}
export const db=_db;
export const FB="https://www.gstatic.com/firebasejs/10.12.2";
