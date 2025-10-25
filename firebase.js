// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAdQ0AN2yh6nVMK4ewrvjaL8FU6JVFx02w",
  authDomain: "sociosphere-aaa18.firebaseapp.com",
  projectId: "sociosphere-aaa18",
  storageBucket: "sociosphere-aaa18.firebasestorage.app",
  messagingSenderId: "114208691725",
  appId: "1:114208691725:web:e245fc966c4d43b364e744",
  measurementId: "G-HFS8M8DQWB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);