// screens/LoginScreen.js  (funciona como un panel lateral)
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { auth, db } from "../firebaseconfig";
import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { ref, get } from "firebase/database";

export default function LoginScreen({ onClose, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);






  const handleLogin = async () => {
    if (!email || !password) return;

    try {
      setLoading(true);

      const res = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const uid = res.user.uid;

      const snap = await get(ref(db, "users/" + uid));

      if (!snap.exists()) {
        setLoading(false);
        alert("User not found.");
        return;
      }

      const userData = snap.val();

       if (!userData.branchID) {
      setLoading(false);
      alert(
        "Access denied.\nAdministrators must use the web admin panel / or create employee accounts."
      );
      return;
    }


      setUser(userData);

      onClose(); // Cerrar panel

      setLoading(false);
    } catch (e) {
      setLoading(false);
      alert(e.message);
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.panel}>

        {/* BOTÓN DE CERRAR */}
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>✖</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Log In / Entrar</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#57829fff"
          autoCapitalize="none"
          
          onChangeText={setEmail}
          value={email}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#588eb1ff"
          secureTextEntry
          onChangeText={setPassword}
          value={password}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Checking..." : "Log In / Entrar"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 9999,                    // 🔥 Ensures it's on top
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "flex-end",
    alignItems: "flex-end",          // Panel viene desde la derecha
  },

  panel: {
    width: "78%",
    height: "100%",
    backgroundColor: "#F2F4F7",
    padding: 20,

    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,

    elevation: 30,            // Android shadow
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },

  closeBtn: {
    alignSelf: "flex-end",
    marginBottom: 10,
  },

  closeText: {
    fontSize: 26,
    color: "#114E92",
    fontWeight: "900",
  },

  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#114E92",
    marginBottom: 25,
  },

  input: {
    backgroundColor: "rgba(238, 238, 238, 0.67)",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    color: "#13475bff",
    borderWidth: 1,
    borderColor: "#013434ff",
  },

  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "white",
    fontWeight: "800",
    fontSize: 16,
  },
});
