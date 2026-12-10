import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {initializeFirestore} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDF3F-Qls1OCfEQ1TQTs1RjqlwZLKHYvfw",
  authDomain: "posttracker-6897a.firebaseapp.com",
  projectId: "posttracker-6897a",
  storageBucket: "posttracker-6897a.firebasestorage.app",
  messagingSenderId: "230073349323",
  appId: "1:230073349323:web:e7593df7e9fa93ea6ad74e"
};

export const SUPER_ADMINS = [
  "galandeharish2015@gmail.com"
];

export const configured = true;
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app,{});
export const FB = "https://www.gstatic.com/firebasejs/10.12.2";