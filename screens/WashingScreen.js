import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";

import { db, storage } from "../firebaseconfig";
import { ref, onValue, remove, set } from "firebase/database";
import { uploadBytes, getDownloadURL, ref as storageRef } from "firebase/storage";

export default function WashingScreen({ user }) {
  const [washing, setWashing] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [finalPhoto, setFinalPhoto] = useState(null);

  // serviceType INDIVIDUAL por carro
  const [serviceTypes, setServiceTypes] = useState({});
const [availableServices, setAvailableServices] = useState([]);

  useEffect(() => {
    if (!user) return;


// Cargar SERVICIOS reales
if (user?.businessID) {
  const srvRef = ref(db, `business/${user.businessID}/services`);

  onValue(srvRef, (snap) => {
    if (snap.exists()) {
      const data = snap.val();
      const arr = Object.keys(data).map((id) => ({
        id,
        label: data[id].label || id,
      }));
      setAvailableServices(arr);
    } else {
      setAvailableServices([]);
    }
  });
}




    const washRef = ref(db, `wash/${user.businessID}`);

    return onValue(washRef, (snapshot) => {
      if (!snapshot.exists()) {
        setWashing([]);
        return;
      }

      const data = snapshot.val();
      const arr = Object.keys(data).map((id) => ({
        id,
        ...data[id],
      }));

      setWashing(arr.reverse());
    });





    
  }, [user]);






  // PICK FINAL PHOTO
  const pickFinalPhoto = async () => {
    let result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
    });

    if (!result.canceled) {
      setFinalPhoto(result.assets[0].uri);
    }
  };

  // SUBIR FOTO A FIREBASE STORAGE
  const uploadFinalPhoto = async (uri, id) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();

      const imageRef = storageRef(storage, `finalPhotos/${user.businessID}/${id}.jpg`);

      await uploadBytes(imageRef, blob);

      // get public url
      return await getDownloadURL(imageRef);
    } catch (e) {
      console.log("UPLOAD ERROR:", e);
      return null;
    }
  };

  // FINISH WASH
  const finishWash = async (car) => {
    const washRef = ref(db, `wash/${user.businessID}/${car.id}`);
    const completedRef = ref(db, `completed/${user.businessID}/${car.id}`);

    const now = new Date().toISOString();

    // upload image
    let finalPhotoURL = null;
    if (finalPhoto) {
      finalPhotoURL = await uploadFinalPhoto(finalPhoto, car.id);
    }

    const completedData = {
      ...car,
      status: "completed",
      finishedAt: now,
      finalPhoto: finalPhotoURL,
      serviceType: serviceTypes[car.id] || "A1",
      finishedBy: user.name || user.email,
    };

    await set(completedRef, completedData);
    await remove(washRef);

    setExpandedId(null);
    setFinalPhoto(null);
  };

  return (
    <View style={styles.container}>

      <Text style={{ color: "white", padding: 10, fontWeight: "bold" }}>
        Washing
      </Text>
      <View style={{ height: 1, backgroundColor: "white", marginBottom: 15 }} />


<View style={{ backgroundColor: "#fff", borderRadius: 10,  paddingVertical:8 , height:"85%" }}>
    

      {washing.map((car) => (
        <View key={car.id} style={styles.card}>
          {/* HEADER */}
          <TouchableOpacity
            onPress={() =>
              setExpandedId(expandedId === car.id ? null : car.id)
            }
            style={styles.rowTop}
          >
            <View>
              <Text style={styles.plate}>
                {car.brand} - {car.model}
              </Text>

              <Text style={styles.plate2}>{car.plate}</Text>

              <Text style={styles.sub}>
                Started: {new Date(car.startedAt).toLocaleString()}
              </Text>
            </View>

            <Text style={styles.expandIcon}>
              {expandedId === car.id ? "▲" : "▼"}
            </Text>
          </TouchableOpacity>

          {/* EXPANDED */}
          {expandedId === car.id && (
            <View style={styles.expandBox}>
              {/* PREVIEW */}
              {finalPhoto && (
                <Image source={{ uri: finalPhoto }} style={styles.preview} />
              )}

              <Text style={styles.label}>Service Type</Text>

          <View style={styles.pickerBox}>
  <Picker
    selectedValue={serviceTypes[car.id] || ""}
    onValueChange={(val) =>
      setServiceTypes((prev) => ({ ...prev, [car.id]: val }))
    }
    style={{ color: "#114E92" }}
  >
    {availableServices.length === 0 ? (
      <Picker.Item label="No services found" value="" />
    ) : (
      availableServices.map((srv) => (
        <Picker.Item key={srv.id} label={srv.id +" - "+ srv.label} value={srv.id} />
      ))
    )}
  </Picker>
</View>


              {/* FINAL PHOTO */}
              <TouchableOpacity
                onPress={pickFinalPhoto}
                style={styles.photoBtn}
              >
                <Text style={styles.photoBtnText}>Take Final Photo</Text>
              </TouchableOpacity>

              {/* FINISH */}
              <TouchableOpacity
                onPress={() => finishWash(car)}
                style={styles.finishBtn}
              >
                <Text style={styles.finishText}>Finish Wash</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}

</View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 14,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: "#b8965fff",
  },
  card: {
    backgroundColor: "#f6f6f6ff",
    borderRadius: 12,
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  expandIcon: {
    fontSize: 16,
    color: "#114E92",
  },
  plate: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#114E92",
  },
  plate2: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e89b0ff",
  },
  sub: {
    color: "#666",
    fontSize: 12,
    marginTop: 2,
  },
  expandBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
  },
  photoBtn: {
    backgroundColor: "#0EA5E9",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  preview: {
    width: "100%",
    height: 160,
    borderRadius: 10,
    marginBottom: 10,
  },
  photoBtnText: {
    color: "white",
    fontSize: 14,
    fontWeight: "700",
  },
  finishBtn: {
    backgroundColor: "#22C55E",
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
    alignItems: "center",
  },
  finishText: {
    color: "white",
    fontWeight: "800",
    fontSize: 15,
  },
  label: {
    color: "#114E92",
    marginBottom: 6,
    fontSize: 14,
    fontWeight: "700",
  },
  pickerBox: {
    backgroundColor: "white",
    borderRadius: 10,
    marginBottom: 14,
    height: 48,
    justifyContent: "center",
  },
});
