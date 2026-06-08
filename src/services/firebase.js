import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBoMuabtXq72s3n0HkvwLuLUxIDXpbk3r0",
  authDomain: "flashcardx-3ff01.firebaseapp.com",
  projectId: "flashcardx-3ff01",
  storageBucket: "flashcardx-3ff01.firebasestorage.app",
  messagingSenderId: "273107052831",
  appId: "1:273107052831:web:478dd8bc54068159f9282a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db, app };
