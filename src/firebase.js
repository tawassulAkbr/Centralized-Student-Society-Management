// Add storage import and export
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // ADDED

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API,
  authDomain: "sociosphere-aaa18.firebaseapp.com",
  projectId: "sociosphere-aaa18",
  storageBucket: "sociosphere-aaa18.appspot.com",
  messagingSenderId: "114208691725",
  appId: "1:114208691725:web:e245fc966c4d43b364e744",
  measurementId: "G-HFS8M8DQWB",
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); 

const googleProvider = new GoogleAuthProvider();

export { app, auth, db, storage, googleProvider };