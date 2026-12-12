import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {initializeAuth,inMemoryPersistence,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {initializeFirestore,memoryLocalCache} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const firebaseConfig = {
  apiKey: "AIzaSyDF3F-Qls1OCfEQ1TQTs1RjqlwZLKHYvfw",
  authDomain: "posttracker-6897a.firebaseapp.com",
  projectId: "posttracker-6897a",
  storageBucket: "posttracker-6897a.firebasestorage.app",
  messagingSenderId: "230073349323",
  appId: "1:230073349323:web:e7593df7e9fa93ea6ad74e"
};
export const SUPER_ADMINS=["galandeharish2015@gmail.com"];
export const configured=true;
const isAdmin=/(?:^|\/)admin(?:\/|$)/.test(location.pathname);
const app=initializeApp(firebaseConfig,isAdmin?'posttracker-admin-v34':'posttracker-user-v34');
export const auth=initializeAuth(app,{persistence:isAdmin?inMemoryPersistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver});
export const db=initializeFirestore(app,{localCache:memoryLocalCache()});
export const FB="https://www.gstatic.com/firebasejs/13.5.0";
