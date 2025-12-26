import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
} from "react-native";
import { db } from "../firebaseconfig";
import { ref, push, onValue, remove, update } from "firebase/database";

export default function EnEsperaScreen({ user , setCurrentPage }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [plateInput, setPlateInput] = useState("");
  const [waitingCars, setWaitingCars] = useState([]);

  const [confirmStart, setConfirmStart] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
const [brand, setBrand] = useState("");
const [model, setModel] = useState("");
const [year, setYear] = useState("");

  // 🟦 CARGA EN TIEMPO REAL
  useEffect(() => {
    if (!user) return;

const carsRef = ref(
  db,
  `business/${user.businessID}/branches/${user.branchID}/waitingCars`
);


    return onValue(carsRef, (snapshot) => {
      if (!snapshot.exists()) {
        setWaitingCars([]);
        return;
      }

      const data = snapshot.val();
      const array = Object.keys(data).map((key) => ({
        id: key,
        ...data[key],
      }));

      setWaitingCars(array.reverse());
    });
  }, [user]);

  // 🟦 CREAR NUEVO CARRO
  const createCar = async () => {
    if (!plateInput.trim()) return;

 const carsRef = ref(
  db,
  `business/${user.businessID}/branches/${user.branchID}/waitingCars`
);

    const newCar = {
      plate: plateInput.trim().toUpperCase(),
      createdAt: new Date().toISOString(),
      status: "waiting",
       
  brand: brand,
  model: model,
  year: year,
    };

    await push(carsRef, newCar);

    setPlateInput("");
    setModalVisible(false);
  };

  // 🟦 START
const startCar = async (car) => {
 const waitRef = ref(
  db,
  `business/${user.businessID}/branches/${user.branchID}/waitingCars/${car.id}`
);

const washRef = ref(
  db,
  `business/${user.businessID}/branches/${user.branchID}/wash/${car.id}`
);


  // agregamos los nuevos datos
  const washingData = {
    ...car,
    status: "washing",
    startedAt: new Date().toISOString(),
  };

  // 1. agregar a la base de datos Wash
  await update(washRef, washingData);

  // 2. eliminar del waiting list
  await remove(waitRef);

  setConfirmStart(null);

  // 3. NAVEGAR AL COMPONENTE WASHING
  setCurrentPage("washing");
};


  // 🟦 DELETE
const deleteCar = async (car) => {
  const carRef = ref(
    db,
    `business/${user.businessID}/branches/${user.branchID}/waitingCars/${car.id}`
  );

  await remove(carRef);
  setConfirmDelete(null);
};



  return (
    <View style={styles.container}>

<Text style={{color:'white' , padding:10 , fontWeight:"bold"}}>Waiters / En Espera</Text>  
    
<View style={{height:1 ,backgroundColor:'white', marginBottom:15}}></View>




<View style={{ backgroundColor: "#fff", borderRadius: 10,  paddingVertical:8 , height:"85%" }}>




      <FlatList
        data={waitingCars}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No cars waiting / Sin Vehiculos.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.rowCard}>
            {/* COLUMN 1 */}
            <View style={styles.colLeft}>
              <Text style={styles.plate}>{item.brand} - {item.model}  </Text>
              <Text style={styles.plate2}>Plate:  {item.plate} </Text>
              <Text style={styles.date}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>

            {/* COLUMN 2 */}
            <View style={styles.colCenter}>
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => setConfirmStart(item)}
              >
                <Text style={styles.startText}>Start / Inicia</Text>
              </TouchableOpacity>
            </View>

            {/* COLUMN 3 */}
            <View style={styles.colRight}>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => setConfirmDelete(item)}
              >
                <Text style={styles.deleteX}>✖</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

</View>


    

      {/* MODAL NUEVO CARRO */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>New Car / Nuevo</Text>

            <TextInput
              style={styles.input}
              placeholderTextColor="#6d7372ff"
              placeholder="License Plate / Placa"
              value={plateInput}
              
              onChangeText={setPlateInput}
              autoCapitalize="characters"
            />
            <Text style={styles.modalLabel}>Brand / Marca</Text>
<TextInput
  style={styles.modalInput}
  placeholder="Brand / Marca" 
  placeholderTextColor="#999"
  value={brand}
  onChangeText={setBrand}
/>

<Text style={styles.modalLabel}>Model / Modelo</Text>
<TextInput
  style={styles.modalInput}
  placeholder="Model / Modelo"
  placeholderTextColor="#999"
  value={model}
  onChangeText={setModel}
/>

<Text style={styles.modalLabel}>Year / Año</Text>
<TextInput
  style={styles.modalInput}
  placeholder="Year / Año"
  placeholderTextColor="#999"
  value={year}
  onChangeText={setYear}
  keyboardType="numeric"
/>


            <TouchableOpacity style={styles.modalBtn} onPress={createCar}>
              <Text style={styles.modalBtnText}>Create / Crear</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>















      {/* MODAL START */}
      <Modal visible={!!confirmStart} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              Start wash for / Inicia Lavado {confirmStart?.plate}?
            </Text>

            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => startCar(confirmStart)}
            >
              <Text style={styles.modalBtnText}>Yes, Start / Si</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setConfirmStart(null)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL DELETE */}
      <Modal visible={!!confirmDelete} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              Delete {confirmDelete?.plate}?
            </Text>

            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: "#D60000" }]}
              onPress={() => deleteCar(confirmDelete)}
            >
              <Text style={styles.modalBtnText}>Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setConfirmDelete(null)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
   <TouchableOpacity
        style={{position: "absolute", bottom:100 ,  right: 24, backgroundColor: "#20877bff", paddingVertical: 14, paddingHorizontal: 22, borderRadius: 20,  zIndex: 1000, color:"#456089ff", borderWidth:2 , borderColor:"#ffffffff", }}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.newText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1 ,
    padding: 14,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
   shadowColor: "#000",
backgroundColor: "#3588b2ff",
   


   },

  empty: {
    textAlign: "center",
    color: "#EAF4FF",
    marginTop: 20,
    fontSize: 12,
  },
  modalLabel: {
  fontSize: 14,
  fontWeight: "700",
  marginTop: 10,
  color: "#114E92",
},

modalInput: {
  backgroundColor: "white",
  borderRadius: 10,
  padding: 10,
  marginBottom: 10,
  borderWidth: 1,
  borderColor: "#DDD",
  fontSize: 14,
},


  // 🟦 90% WIDTH CARD — EXACTO COMO PEDISTE
  rowCard: {
    width: "96%",
    marginLeft: "2%",
    marginBottom: 12,
    backgroundColor: "#efefefff",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  colLeft: {
    flex: 2,
  },
  colCenter: {
    flex: 1,
    alignItems: "center",
  },
  colRight: {
    flex: 1,
    alignItems: "center",
  },

  plate: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#114E92",
  },
 plate2: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e89b0ff",
  },
  date: {
    fontSize: 11,
    color: "#666",
  },

  startBtn: {
    backgroundColor: "#0EA5E9",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  startText: {
    color: "white",
    fontSize: 12,
    fontWeight: "700",
  },

  deleteBtn: {
    backgroundColor: "#FFE5E5",
    padding: 8,
    borderRadius: 30,
  },
  deleteX: {
    color: "#D60000",
    fontSize: 14,
    fontWeight: "900",
  },

  newBtn: {
    position: "absolute",
    bottom: 30,
    right: 24,
    backgroundColor: "#0EA5E9",
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 50,
    elevation: 5,
  },

  newText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  modalBox: {
    width: "80%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
  },

  modalTitle: {
    fontSize: 19,
    textAlign: "center",
    fontWeight: "700",
    color: "#114E92",
    marginBottom: 14,
  },

  input: {
    backgroundColor: "#f7f2f2ff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    
    color: "#13475bff",
  },

  modalBtn: {
    backgroundColor: "#0EA5E9",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },

  modalBtnText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  cancel: {
    textAlign: "center",
    color: "#114E92",
    fontSize: 14,
    fontWeight: "600",
  },
});
