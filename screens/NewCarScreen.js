import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function NewCarScreen({ navigation }) {
  const [licensePlate, setLicensePlate] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");

  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const [startPhoto, setStartPhoto] = useState(null);
  const [endPhoto, setEndPhoto] = useState(null);

  // ---- TAKE PHOTO ----
  const takePhoto = async (type) => {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      alert("Camera permission is required.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.6,
    });

    if (!result.canceled) {
      if (type === "start") setStartPhoto(result.assets[0].uri);
      if (type === "end") setEndPhoto(result.assets[0].uri);
    }
  };

  // ---- START TIME ----
  const handleStart = () => {
    setStartTime(new Date().toISOString());
    alert("Car inspection STARTED");
  };

  // ---- END TIME ----
  const handleFinish = () => {
    setEndTime(new Date().toISOString());
    alert("Car inspection FINISHED");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>New Car Entry</Text>

      {/* LICENSE PLATE */}
      <TextInput
        style={styles.input}
        placeholder="License Plate"
        value={licensePlate}
        onChangeText={setLicensePlate}
      />

      {/* BRAND */}
      <TextInput
        style={styles.input}
        placeholder="Brand"
        value={brand}
        onChangeText={setBrand}
      />

      {/* MODEL */}
      <TextInput
        style={styles.input}
        placeholder="Model"
        value={model}
        onChangeText={setModel}
      />

      {/* YEAR */}
      <TextInput
        style={styles.input}
        placeholder="Year"
        value={year}
        onChangeText={setYear}
        keyboardType="numeric"
      />

      {/* START PHOTO */}
      <Text style={styles.sectionTitle}>Start Photo</Text>

      {startPhoto && (
        <Image source={{ uri: startPhoto }} style={styles.photo} />
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={() => takePhoto("start")}
      >
        <Text style={styles.buttonText}>Take Start Photo</Text>
      </TouchableOpacity>

      {/* START BUTTON */}
      <TouchableOpacity style={styles.startButton} onPress={handleStart}>
        <Text style={styles.startText}>
          {startTime ? "Started ✔" : "Start"}
        </Text>
      </TouchableOpacity>

      {/* END PHOTO */}
      <Text style={styles.sectionTitle}>End Photo</Text>

      {endPhoto && (
        <Image source={{ uri: endPhoto }} style={styles.photo} />
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={() => takePhoto("end")}
      >
        <Text style={styles.buttonText}>Take End Photo</Text>
      </TouchableOpacity>

      {/* FINISH BUTTON */}
      <TouchableOpacity style={styles.finishButton} onPress={handleFinish}>
        <Text style={styles.finishText}>
          {endTime ? "Finished ✔" : "Finish"}
        </Text>
      </TouchableOpacity>

      {/* BACK BUTTON */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#E6F4FE",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#114E92",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d0d0d0",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 8,
    color: "#114E92",
  },
  photo: {
    width: "100%",
    height: 160,
    borderRadius: 10,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 14,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
  },
  startButton: {
    backgroundColor: "#34A853",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 20,
  },
  startText: {
    color: "white",
    fontWeight: "800",
  },
  finishButton: {
    backgroundColor: "#C62828",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  finishText: {
    color: "white",
    fontWeight: "800",
  },
  backButton: {
    marginTop: 30,
    alignSelf: "center",
  },
  backText: {
    fontSize: 16,
    color: "#114E92",
    fontWeight: "700",
  },
});
