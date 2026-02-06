import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBVUf97xgIwMB-zcW8UkvVtIKWd3x9QW3A",
  authDomain: "nich-salon-ecommerce.firebaseapp.com",
  projectId: "nich-salon-ecommerce",
  storageBucket: "nich-salon-ecommerce.firebasestorage.app",
  messagingSenderId: "185025145289",
  appId: "1:185025145289:web:c219ecb229fd801b4c6018",
  measurementId: "G-YJMDQDD188"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log("✅ Firebase initialized successfully");

export { db };
export const isConfigured = true;