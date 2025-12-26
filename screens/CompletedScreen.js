// screens/CompletedScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Image,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { db } from "../firebaseconfig";
import { ref, onValue } from "firebase/database";

export default function CompletedScreen({ user , activeBranchID  }) {
  const [completedCars, setCompletedCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState(null); // null = aún no se ha filtrado

  // MODAL PLACA
  const [showPlateModal, setShowPlateModal] = useState(false);
  const [plateInput, setPlateInput] = useState("");
const [expandedId, setExpandedId] = useState(null);

  // DATE PICKER
  const [showDatePicker, setShowDatePicker] = useState(false);

useEffect(() => {
  if (!user || !activeBranchID) {
    setCompletedCars([]);
    setFilteredCars(null);
    return;
  }

  const completedRef = ref(
    db,
    `business/${user.businessID}/branches/${activeBranchID}/completed`
  );

  return onValue(completedRef, (snapshot) => {
    if (!snapshot.exists()) {
      setCompletedCars([]);
      setFilteredCars(null);
      return;
    }

    const data = snapshot.val();
    const arr = Object.keys(data).map((id) => ({
      id,
      ...data[id],
    }));

    // ordenar por fecha (más reciente primero)
    arr.sort(
      (a, b) =>
        new Date(b.finishedAt || b.createdAt).getTime() -
        new Date(a.finishedAt || a.createdAt).getTime()
    );

    setCompletedCars(arr);
    setFilteredCars(null);
  });
}, [user, activeBranchID]);


  // 🔵 FILTRAR POR PLACA
  const handleSearchPlate = () => {
    const query = plateInput.trim().toUpperCase();
    if (!query) {
      setFilteredCars([]);
      setShowPlateModal(false);
      return;
    }

    const results = completedCars.filter((car) =>
      (car.plate || "").toUpperCase().includes(query)
    );

    setFilteredCars(results);
    setShowPlateModal(false);
  };

  // 🔵 FILTRAR POR FECHA (todo lo que se completó ese día)
  const handlePickDate = (_, selectedDate) => {
    setShowDatePicker(false);
    if (!selectedDate) return;

    const selectedDay = selectedDate.toDateString();

    const results = completedCars.filter((car) => {
      if (!car.finishedAt) return false;
      const carDay = new Date(car.finishedAt).toDateString();
      return carDay === selectedDay;
    });

    setFilteredCars(results);
  };

  // 🔵 LIMPIAR FILTROS
  const handleClear = () => {
    setFilteredCars(null);
    setPlateInput("");
  };

const dataToShow =
  filteredCars === null ? completedCars : filteredCars;










  return (
    <View style={styles.container}>

<Text style={{color:'white' , padding:10 , fontWeight:"bold"}}>History / Historial </Text>
<View style={{height:1 ,backgroundColor:'white', marginBottom:15}}></View>


      {/* FILTROS TOP BAR: 3 BOTONES EN UNA FILA */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.topBtn}
          onPress={() => setShowPlateModal(true)}
        >
          <Text style={styles.topBtnText}>🪪</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.topBtn}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.topBtnText}>🗓️</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.topBtn} onPress={handleClear}>
          <Text style={styles.topBtnText}>🫧🧹</Text>
        </TouchableOpacity>
      </View>

      {/* MENSAJE INICIAL */}
      {filteredCars === null && (
        <Text style={styles.hint}>
         filter
        </Text>
      )}

      {/* RESULTADOS */}
      <ScrollView style={styles.resultsArea}>


        {dataToShow.length > 0 ? (

dataToShow.map((car) => (
  <View key={car.id} style={styles.card}>

    {/* ROW SUPERIOR (toca para expandir) */}
    <TouchableOpacity
      onPress={() =>
        setExpandedId(expandedId === car.id ? null : car.id)
      }
      style={styles.rowTop}
    >
      <View>
        <Text style={styles.plate}>{car.plate}</Text>

        {car.brand && (
          <Text style={styles.sub}>
            {car.brand} {car.model} {car.year}
          </Text>
        )}

        <Text style={styles.sub}>
          Finished:{" "}
          {car.finishedAt
            ? new Date(car.finishedAt).toLocaleString()
            : "-"}
        </Text>

        {car.serviceType && (
          <Text style={styles.sub}>
            Service: {car.serviceType}
          </Text>
        )}
      </View>

      <Text style={styles.expandIcon}>
        {expandedId === car.id ? "▲" : "▼"}
      </Text>
    </TouchableOpacity>

    {/* PANEL EXPANDIBLE */}
    {expandedId === car.id && (
      <View style={styles.expandBox}>
        
        {/* FOTO FINAL */}
        {car.finalPhoto && (
          <Image
            source={{ uri: car.finalPhoto }}
            style={styles.finalPhoto}
          />
        )}

        <Text style={styles.detailText}>
          Completed by: {car.finishedBy}
        </Text>

        {car.createdAt && (
          <Text style={styles.detailText}>
            Created: {new Date(car.createdAt).toLocaleString()}
          </Text>
        )}

        {car.startedAt && (
          <Text style={styles.detailText}>
            Started: {new Date(car.startedAt).toLocaleString()}
          </Text>
        )}

        {car.finishedAt && (
          <Text style={styles.detailText}>
            Finished: {new Date(car.finishedAt).toLocaleString()}
          </Text>
        )}
      </View>
    )}
  </View>
))


         




        ) : filteredCars !== null ? (
          <Text style={styles.noResults}>No matches found.</Text>
        ) : null}
      </ScrollView>

      {/* MODAL PARA PLACA */}
      <Modal
        transparent
        visible={showPlateModal}
        animationType="fade"
        onRequestClose={() => setShowPlateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Plate / Matricula 🪪</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter plate / Introduce matricula"
              placeholderTextColor="#999"
              value={plateInput}
              onChangeText={setPlateInput}
              autoCapitalize="characters"
            />

            <TouchableOpacity
              style={styles.modalBtn}
              onPress={handleSearchPlate}
            >
              <Text style={styles.modalBtnText}>Search / Buscar</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowPlateModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DATE PICKER */}
      {showDatePicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="calendar"
          onChange={handlePickDate}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#20999bff",
         borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 14,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  topBtn: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: "#E6F4FE",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  topBtnText: {
    color: "#114E92",
    fontWeight: "700",
    fontSize: 14,
  },

  hint: {
    color: "#EAF4FF",
    fontSize: 13,
    marginBottom: 8,
  },

  resultsArea: {
    flex: 1,
  },

  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },

  plate: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#114E92",
  },

  sub: {
    fontSize: 13,
    color: "#444",
    marginTop: 4,
  },

  subSmall: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },

  noResults: {
    color: "#EAF4FF",
    textAlign: "center",
    marginTop: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 14,
    padding: 18,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#114E92",
    marginBottom: 10,
    textAlign: "center",
  },

  modalInput: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    fontSize: 14,
  },

  modalBtn: {
    backgroundColor: "#114E92",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  modalBtnText: {
    color: "white",
    fontWeight: "700",
    fontSize: 14,
  },

  modalCancel: {
    textAlign: "center",
    color: "#666",
    marginTop: 10,
    fontSize: 13,
  },


  rowTop: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

expandIcon: {
  fontSize: 18,
  color: "#114E92",
},

expandBox: {
  marginTop: 12,
  paddingTop: 10,
  borderTopWidth: 1,
  borderTopColor: "#DDD",
},

finalPhoto: {
  width: "100%",
  height: 170,
  borderRadius: 10,
  marginBottom: 12,
},

detailText: {
  fontSize: 13,
  color: "#333",
  marginTop: 4,
},

});
