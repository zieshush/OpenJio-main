import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBhCqQvvV3Hp9flTf4n52XmPWS06D_lAik",
  authDomain: "openjio-a97a1.firebaseapp.com",
  projectId: "openjio-a97a1",
  storageBucket: "openjio-a97a1.firebasestorage.app",
  messagingSenderId: "434393813508",
  appId: "1:434393813508:web:3c99c6a64630d5d7d45b51",
  measurementId: "G-Z20LY8R3HG"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);