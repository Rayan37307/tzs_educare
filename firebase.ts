import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { initializeAuth, inMemoryPersistence } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDVuzXl_Ce4tmt7p-EaSYosYgBvgM9pZ3w",
  authDomain: "project-practice-a5f78.firebaseapp.com",
  projectId: "project-practice-a5f78",
  storageBucket: "project-practice-a5f78.firebasestorage.app",
  messagingSenderId: "278488893888",
  appId: "1:278488893888:web:ffedcc13103443bb006025",
  measurementId: "G-VLBS6TNEZ9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

const auth = initializeAuth(app, {
  persistence: inMemoryPersistence,
});

export { app, db, storage, auth };
