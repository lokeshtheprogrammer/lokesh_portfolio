// FIREBASE CONFIGURATION
// Configured with user credentials

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL, uploadBytesResumable } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyDi-tdloUuso7Twve4QmG7tCjc2_qJXej0",
  authDomain: "lokesh-b4f1e.firebaseapp.com",
  databaseURL: "https://lokesh-b4f1e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "lokesh-b4f1e",
  storageBucket: "lokesh-b4f1e.firebasestorage.app",
  messagingSenderId: "209204148522",
  appId: "1:209204148522:web:a8ce5ed6414fa5cc530653",
  measurementId: "G-S9YGGWGRJZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const analytics = getAnalytics(app);

export { auth, db, storage, analytics, signInWithEmailAndPassword, onAuthStateChanged, signOut, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, setDoc, getDoc, ref, uploadBytes, getDownloadURL, uploadBytesResumable };
