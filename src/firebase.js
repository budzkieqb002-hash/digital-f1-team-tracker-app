import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "AIzaSyD6-GVwOJfeaxXULUmiMVPDFaS52pR-HCI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "digitalf1teamtracker-firebase.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "digitalf1teamtracker-firebase",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "digitalf1teamtracker-firebase.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "68981450095",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "1:68981450095:web:af217c245d5f286ecc749a",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? "G-J1C2YD04NX",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
