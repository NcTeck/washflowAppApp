// screens/DashboardScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
  ImageBackground
} from "react-native";
import LoginScreen from "./LoginScreen";
import EnEsperaScreen from "./EnEsperaScreen";
import WashingScreen from "./WashingScreen";
import CompletedScreen from "./CompletedScreen";
import { onValue, ref } from "firebase/database";
import { db } from "../firebaseconfig";

export default function DashboardScreen({
  user,
  setUser,
  currentPage,
  setCurrentPage
}) {
  const [showLogin, setShowLogin] = useState(false);
  const [logo, setLogo] = useState('');

  const [completedToday, setCompletedToday] = useState([]);




useEffect(() => {

const businessID2 = user?.businessID;

  if (!user?.businessID) return;

  const bizRef = ref(db, `business/${user.businessID}/logo`);

  const unsub = onValue(bizRef, (snap) => {
    if (snap.exists()) {
      setLogo(snap.val());
    } else {
      setLogo(""); // No hay logo
    }
  });



 const compRef = ref(db, `completed/${businessID2}`);

    const unsub2 = onValue(compRef, snap => {
      if (!snap.exists()) {
        setCompletedToday([]);
        return;
      }

      const data = snap.val();
      const today = new Date().toISOString().split("T")[0];

      const list = Object.values(data).filter(
        car => car.finishedAt?.startsWith(today)
      );

      setCompletedToday(list);
    });



return () => {
  unsub();
  unsub2();
};

}, [user?.businessID , completedToday.length]);






  return (
    <View style={styles.container}>

      {/* LOGIN PANEL */}
      {showLogin && (
  <View style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%", zIndex:9999 }}>
    <LoginScreen
      onClose={() => setShowLogin(false)}
      setUser={setUser}
    />
  </View>
)}


      {/* HEADER + TOP BAR */}
      <View style={styles.headerWrapper}>

        {/* TOP HEADER */}
      <View style={styles.topHeader}>

  {/* LEFT SIDE: NAME + LOGO */}


  {/* BUSINESS LOGO */}
    <Image
    source={{ uri: logo }}
    style={styles.logo}
    resizeMode="contain"
  />
  <View style={styles.leftBox}>

  

    {/* USERNAME */}
    <Text style={styles.username}>
      {user ? user.name || user.email : "Guest"}
    </Text>

  </View>



  {/* RIGHT SIDE: LOGIN / LOGOUT */}
  <View style={styles.rightButtons}>

    {/* LOGIN */}
    <TouchableOpacity
      style={styles.iconButton}
      onPress={() => setShowLogin(true)}
    >
      <Text style={styles.iconEmoji}>🔑</Text>
      <Text style={styles.iconLabel}>Login</Text>
    </TouchableOpacity>

    {/* LOGOUT */}
    <TouchableOpacity
      style={styles.iconButton}
      onPress={() => {
        setUser(null);
        setCurrentPage("dashboard");
      }}
    >
      <Text style={styles.iconEmoji}>🚪</Text>
      <Text style={styles.iconLabel}>Logout</Text>
    </TouchableOpacity>

  </View>

</View>








<ImageBackground style={{ width: "100%", marginTop:10 }}       source={require("./imgs/bg.jpg")}
>
        {/* TOP BAR */}
        <View style={styles.topBar}>



          <TouchableOpacity onPress={() => setCurrentPage("queue")}>
<View style={styles.waterBubble}>
            <Text style={styles.topIcon}>⏰</Text>
</View>
          </TouchableOpacity>

  {/* WASHING */}
  <TouchableOpacity onPress={() => setCurrentPage("washing")}>
<View style={styles.waterBubble}> 

    <Text style={styles.topIcon}>🚿</Text>
    </View>
  
  </TouchableOpacity>

  {/* COMPLETED / HISTORY */}
  <TouchableOpacity onPress={() => setCurrentPage("completed")} style={styles.topBtn}>
    <View style={styles.waterBubble}>
    <Text style={styles.topIcon}>📝</Text>
    </View> 
  </TouchableOpacity>


        </View>
</ImageBackground>
 <Text style={{ fontSize: 18, fontWeight: "bold",  }}>
        Completed Today ({completedToday.length})
      </Text>







      </View>











      {/* RENDER AREA */}
 <View style={styles.renderArea}>
  {/* SI NO HAY LOGIN → NO MOSTRAR NADA */}
  {!user && (
    <Text style={{  fontSize: 16, fontWeight: "600" }}>
      Please log in to view content.
    </Text>
  )}

  {/* SI HAY LOGIN → MOSTRAR CONTENIDO */}
  {user && currentPage === "queue" && (
<EnEsperaScreen user={user} setCurrentPage={setCurrentPage} />
  )}

  {user && currentPage === "register" && (
    <RegisterScreen businessID={user.businessID} />
  )}

{user && currentPage === "washing" && (
  <WashingScreen user={user} />
)}

  {user && currentPage === "completed" && (
    <CompletedScreen user={user} />
  )}

  {user && currentPage === "dashboard" && (
<EnEsperaScreen user={user} setCurrentPage={EnEsperaScreen} />
  )}







</View>


    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f2f2ff",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight + 10 : 10,

color: "#123b4bff",

      shadowOffset: { width: 10, height: -14 },
  shadowOpacity: 0.35,
  shadowRadius: 6,
  elevation: 10,
  },

  headerWrapper: {
    paddingBottom: 20,
  },

  topHeader: {
    paddingHorizontal: 16,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  username: {
    fontSize: 15,
    fontWeight: "800",
    color: "#114E92",
  },

  rightButtons: {
    flexDirection: "row",
    gap: 14,
  },

  iconButton: {
    alignItems: "center",
  },

  iconEmoji: {
    fontSize: 18,
    backgroundColor: "white",
    padding: 8,
    borderRadius: 100,
  },

  iconLabel: {
    fontSize: 9,
    fontWeight: "700",
    marginTop: 2,
    color: "#114E92",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,


  },





  
  topIcon: {
    fontSize: 30,
  },

  renderArea: {
    flex: 1,

    marginTop: 4,
  },

  renderText: {
    fontSize: 14,
    color: "#093840ff",
    fontWeight: "600",
  },
  leftBox: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

logo: {
  width: 102,
  height: 52,
  borderRadius: 8,
  backgroundColor: "#ddd",
},







waterBubble: {
  width: 55,
  height: 55,
  borderRadius: 999,
  backgroundColor: "rgba(173, 216, 230, 0.35)", // azul agua transparente
  borderWidth: 1.5,
  borderColor: "rgba(255, 255, 255, 0.7)", // borde brillante
  justifyContent: "center",
  alignItems: "center",

  shadowColor: "#5bc0f8",
  shadowOpacity: 0.35,
  shadowOffset: { width: 0, height: 3 },
  shadowRadius: 6,
  elevation: 8, // Android shadow

  backdropFilter: "blur(10px)", // iOS web view effect
}






});
