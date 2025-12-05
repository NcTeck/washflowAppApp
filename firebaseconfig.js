// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAMUI5i1Dwrt3ARiW4usxhdDEZhsPLDWOw",
  authDomain: "washflowbyncteck.firebaseapp.com",
  databaseURL: "https://washflowbyncteck-default-rtdb.firebaseio.com",
  projectId: "washflowbyncteck",
  storageBucket: "washflowbyncteck.firebasestorage.app",
  messagingSenderId: "919300118730",
  appId: "1:919300118730:web:798951b5186647ec713c33"
};



const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export const storage = getStorage(app);
