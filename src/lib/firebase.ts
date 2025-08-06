import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBUyOMvoAAJxtRZhMNi4XJcZPd0maTfuvA",
  authDomain: "standreasfinances.firebaseapp.com",
  projectId: "standreasfinances",
  storageBucket: "standreasfinances.firebasestorage.app",
  messagingSenderId: "1030827271277",
  appId: "1:1030827271277:web:edb7bab0c78cda9c578b64",
  measurementId: "G-RYTQE454PB"
};
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { db };
