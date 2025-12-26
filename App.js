// App.js
import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebaseconfig";
import { ref, onValue } from "firebase/database";
import DashboardScreen from "./screens/DashboardScreen";


export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [loadingSession, setLoadingSession] = useState(true);

  // 🔥 RESTORE SESSION AUTOMÁTICAMENTE
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const saved = await AsyncStorage.getItem("user");
        if (saved) {
          setUser(JSON.parse(saved));
        }
      } catch (e) {
        console.log("Error loading saved session:", e);
      }
      setLoadingSession(false);
    };

    restoreSession();
  }, []);

  // 🔥 LISTENER OFICIAL DE FIREBASE AUTH
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {

      onAuthStateChanged(auth, userr => {

if (userr) {



      if (firebaseUser) {
        // Buscar datos del usuario en Firebase DB
        const userRef = ref(db, `users/${firebaseUser.uid}`);
        onValue(userRef, (snap) => {
          if (snap.exists()) {
            const dbUser = { uid: firebaseUser.uid, ...snap.val() };
            setUser(dbUser);

            // Guardar sesión persistente
            AsyncStorage.setItem("user", JSON.stringify(dbUser));
          }
        });
      } else {
        setUser(null);
        AsyncStorage.removeItem("user");
      }
    }


      })
    });




    return () => unsub();
  }, []);

  if (loadingSession) {
    return null; // Puedes poner un loader si quieres
  }

  return (
    <DashboardScreen
      user={user}
      setUser={setUser}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
    />
  );
}
