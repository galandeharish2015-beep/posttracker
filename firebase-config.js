import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDF3F-Qls1OCfEQ1TQTs1RjqlwZLKHYvfw",
  authDomain: "posttracker-6897a.firebaseapp.com",
  projectId: "posttracker-6897a",
  storageBucket: "posttracker-6897a.firebasestorage.app",
  messagingSenderId: "230073349323",
  appId: "1:230073349323:web:e7593df7e9fa93ea6ad74e"
};

// Super Admin Gmail
export const SUPER_ADMINS = [
  "galandeharish2015@gmail.com"
];

// Firebase Initialization
export const configured =
  !firebaseConfig.apiKey.startsWith("PASTE");

const app = initializeApp(firebaseConfig);

// Google Authentication
export const auth = getAuth(app);

// Firestore Database and Offline Cache
let _db;

try {
  _db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch (e) {
  _db = initializeFirestore(app, {});
}

export const db = _db;

export const FB =
  "https://www.gstatic.com/firebasejs/10.12.2";
