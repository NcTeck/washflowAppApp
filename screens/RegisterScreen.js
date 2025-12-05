// screens/RegisterScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import { auth, db } from "../firebaseconfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";

// función para generar Business ID corto
const generateBusinessID = () => {
  return "BIZ-" + Math.random().toString(36).substring(2, 8).toUpperCase();
};

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !businessName || !email || !password) {
      Alert.alert("Missing fields", "Please fill out all fields.");
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const uid = userCredential.user.uid;

      // 2️⃣ Crear Business ID
      const businessID = generateBusinessID();

      // 3️⃣ Guardar ADMIN en /users/uid
      await set(ref(db, "users/" + uid), {
        uid: uid,
        name: name,
        email: email.trim(),
        businessID: businessID,
        role: "admin",
      });

      // 4️⃣ Guardar negocio en /business/businessID
      await set(ref(db, "business/" + businessID), {
        businessID: businessID,
        name: businessName,
        createdBy: uid,
        createdAt: Date.now(),
      });

      setLoading(false);

      Alert.alert("Success", "Business created successfully!");

      // 5️⃣ Mover directo al Dashboard
      navigation.replace("Dashboard", {
        user: {
          uid: uid,
          name: name,
          email: email.trim(),
          businessID: businessID,
          role: "admin",
        },
      });

    } catch (error) {
      setLoading(false);
      console.log(error);
      Alert.alert("Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Car Wash</Text>
      <Text style={styles.subtitle}>Admin Registration</Text>

      <TextInput
        style={styles.input}
        placeholder="Your name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Car wash name"
        value={businessName}
        onChangeText={setBusinessName}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Creating..." : "Create Business"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Back to login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "800", textAlign: "center" },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 24,
    color: "#6b7280",
  },
  input: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "white", fontWeight: "700" },
  link: { marginTop: 16, textAlign: "center", color: "#2563eb", fontWeight: "600" },
});
