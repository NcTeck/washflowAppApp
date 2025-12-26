import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { db } from "../firebaseconfig";
import { ref, onValue, push, set } from "firebase/database";

export default function RequestSupply({ user , activeBranchID }) {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState("");

useEffect(() => {
  if (!user?.businessID || !activeBranchID) {
    setProducts([]);
    return;
  }

  const prodRef = ref(
    db,
    `business/${user.businessID}/branches/${activeBranchID}/supplyProducts`
  );

  return onValue(prodRef, (snap) => {
    if (snap.exists()) {
      const values = Object.values(snap.val() || {});
      setProducts(values.filter(v => typeof v === "string"));
    } else {
      setProducts([]);
    }
  });
}, [user, activeBranchID]);


const sendRequest = async () => {
  const normalizedProduct = productName.trim();

  if (!normalizedProduct) {
    Alert.alert("Error", "Please enter or select a product.");
    return;
  }

  const reqRef = push(
    ref(
      db,
      `business/${user.businessID}/branches/${activeBranchID}/supplyRequests`
    )
  );

  await set(reqRef, {
    product: normalizedProduct,
    quantity: quantity || null,
    employee: user.name || user.email,
    employeeId: user.uid,
    branchID: activeBranchID,
    createdAt: new Date().toISOString(),
  });

  // 🔥 GUARDAR PRODUCTO SOLO SI NO EXISTE
  if (!products.includes(normalizedProduct)) {
    const newProdRef = push(
      ref(
        db,
        `business/${user.businessID}/branches/${activeBranchID}/supplyProducts`
      )
    );
    await set(newProdRef, normalizedProduct);
  }

  // ✅ ESTE ES EL ÚNICO SET
  setSelectedProduct(normalizedProduct);

  // limpiar inputs (NO selectedProduct)
  setProductName("");
  setQuantity("");

  Alert.alert("✅ Sent", "Supply request sent successfully.");
};


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supplies Request / Solicitud</Text>
      <View style={styles.divider} />

      <View style={styles.cardContainer}>
        <ScrollView>
          <Text style={styles.label}>Existing Product</Text>

          <View style={styles.pickerBox}>
            <Picker
              selectedValue={selectedProduct}
              onValueChange={(val) => {
                setSelectedProduct(val);
                setProductName(val);
              }}
            >
              <Picker.Item label="Select product" value="" color="#999" />
              {products.map((p, i) => (
                <Picker.Item key={i} label={p} value={p} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Product name</Text>
          <TextInput
            value={productName}
            onChangeText={setProductName}
            placeholder="Enter product"
            style={styles.input}
          />

          <Text style={styles.label}>Quantity (optional)</Text>
          <TextInput
            value={quantity}
            onChangeText={setQuantity}
            placeholder="Quantity"
            keyboardType="numeric"
            style={styles.input}
          />

          <TouchableOpacity style={styles.sendBtn} onPress={sendRequest}>
            <Text style={styles.sendText}>Send Request / Enviar Peticion</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 14,
    backgroundColor: "#a36baeff",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  title: {
    color: "white",
    fontWeight: "bold",
    padding: 10,
  },
  divider: {
    height: 1,
    backgroundColor: "white",
    marginBottom: 15,
  },
  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    height: "85%",
    paddingVertical: 8,
  },
  label: {
    color: "#114E92",
    fontWeight: "700",
    marginLeft: 14,
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 14,
    marginBottom: 12,
  },
  pickerBox: {
    backgroundColor: "white",
    borderRadius: 10,
    marginHorizontal: 14,
    marginBottom: 12,
    height: 48,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  sendBtn: {
    backgroundColor: "#0EA5E9",
    padding: 14,
    borderRadius: 12,
    margin: 16,
    alignItems: "center",
  },
  sendText: {
    color: "white",
    fontWeight: "800",
    fontSize: 15,
  },
});
