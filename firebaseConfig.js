import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB1EwNVstHb08DtALGxUUpWh7vyA80jNCI",
  authDomain: "msf-cart.firebaseapp.com",
  projectId: "msf-cart",
  storageBucket: "msf-cart.firebasestorage.app",
  messagingSenderId: "986032188093",
  appId: "1:986032188093:web:c55a821623eedd591825d4",
  measurementId: "G-TN9FLC6WND"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
