import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Read configuration
const firebaseConfig = {
  apiKey: "AIzaSyATT5pAThqX1zKUq86MEXdOidFkEvFSL78",
  authDomain: "seismic-surface-8sjh2.firebaseapp.com",
  projectId: "seismic-surface-8sjh2",
  storageBucket: "seismic-surface-8sjh2.firebasestorage.app",
  messagingSenderId: "962450200681",
  appId: "1:962450200681:web:3c1ff063fd711195dbeaf8",
  firestoreDatabaseId: "ai-studio-darkvelvetcakesh-7a159ba9-1d48-49cd-b6dc-56f6481644be"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
