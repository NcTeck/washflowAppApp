import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
  ImageBackground,
  Linking
} from "react-native";
import LoginScreen from "./LoginScreen";
import EnEsperaScreen from "./EnEsperaScreen";
import WashingScreen from "./WashingScreen";
import CompletedScreen from "./CompletedScreen";
import NcTeckModal from "./NcTeckModal";

import { onValue, ref, get } from "firebase/database";
import { db } from "../firebaseconfig";
import RequestSupply from "./RequestSupply";

export default function DashboardScreen({
  user,
  setUser,
  currentPage,
  setCurrentPage,

}) {
  const [showLogin, setShowLogin] = useState(false);
  const [logo, setLogo] = useState("");
  const [showNcModal, setShowNcModal] = useState(false);
  const [completedToday, setCompletedToday] = useState([]);

  const [blocked, setBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState("");

const activeBranchID = user?.branchID || "";



  function isTodayLocal(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    const now = new Date();
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  }

  // 🔥 CHECK TRIAL & MANUAL DISABLE
  useEffect(() => {
    if (!user?.businessID) return;

    const bizRef = ref(db, `business/${user.businessID}`);
    const unsub = onValue(bizRef, snap => {
      if (!snap.exists()) return;

      const biz = snap.val();
      const now = Date.now();

      const expired = biz.trialEnd && biz.trialEnd < now;
      const manualOff = biz.manualDisabled === true;

      if (expired) {
        setBlocked(true);
        setBlockReason("Your trial has expired.");
      } else if (manualOff) {
        setBlocked(true);
        setBlockReason("This business has been disabled by admin.");
      } else {
        setBlocked(false);
      }
    });

    return () => unsub();
  }, [user]);

  // 🔥 LOGO LOADER
  useEffect(() => {
    if (!user?.businessID) return;

    const bizRef = ref(db, `business/${user.businessID}/logo`);
    const unsub = onValue(bizRef, snap => {
      setLogo(snap.exists() ? snap.val() : "");
    });

    return () => unsub();
  }, [user?.businessID]);

  // 🔥 COMPLETED TODAY
 useEffect(() => {
  if (!user?.businessID || !activeBranchID) {
    setCompletedToday([]);
    return;
  }

  const compRef = ref(
    db,
    `business/${user.businessID}/branches/${activeBranchID}/completed`
  );

  const unsub = onValue(compRef, snap => {
    if (!snap.exists()) {
      setCompletedToday([]);
      return;
    }

    const today = Object.values(snap.val()).filter(car =>
      isTodayLocal(car.finishedAt)
    );

    setCompletedToday(today);
  });

  return () => unsub();
}, [user?.businessID, activeBranchID]);


  // ============================================
  // 🔥 RENDER BLOCKED SCREEN
  // ============================================
  if (user && blocked) {
    return (
      <View style={styles.blockContainer}>
        <Text style={styles.blockTitle}>🚫 Access Restricted</Text>
        <Text style={styles.blockMsg}>{blockReason}</Text>

        <TouchableOpacity
          style={styles.blockBtn}
          onPress={() => Linking.openURL("https://washflowbyncteck.web.app")}
        >
          <Text style={styles.blockBtnTxt}>Activate Plan</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setUser(null)}>
          <Text style={styles.blockLogout}>Log out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ============================================
  // NORMAL DASHBOARD UI
  // ============================================
  return (
    <View style={styles.container}>

      {/* LOGIN WINDOW */}
      {showLogin && (
        <View style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%", zIndex:9999 }}>
          <LoginScreen
            onClose={() => setShowLogin(false)}
            setUser={setUser}
          />
        </View>
      )}

      {/* HEADER */}
      <View style={styles.headerWrapper}>
        <View style={styles.topHeader}>

          <Image
            source={{ uri: logo }}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.leftBox}>
            <Text style={styles.username}>
              {user ? user.name || user.email : "Guest"}
            </Text>
          </View>

          <View style={styles.rightButtons}>
            <TouchableOpacity style={styles.iconButton} onPress={() => setShowLogin(true)}>
              <Text style={styles.iconEmoji}>🔑</Text>
              <Text style={styles.iconLabel}>In / Entra</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => {
                setUser(null);
                setCurrentPage("dashboard");
              }}
            >
              <Text style={styles.iconEmoji}>🚪</Text>
              <Text style={styles.iconLabel}>Out / Salir</Text>
            </TouchableOpacity>
          </View>

        </View>


<View style={{ flexDirection:"row", justifyContent:"space-between", paddingHorizontal:16, marginTop:10 }}>
       

          <TouchableOpacity  onPress={() => Linking.openURL("https://washflowbyncteck.web.app")} style={{ backgroundColor:"rgba(229, 228, 228, 1)" , paddingHorizontal:20 , borderRadius:5 , paddingVertical:6  }} >
            <Text>Admin💻</Text>
          </TouchableOpacity>


<Text style={{ fontWeight:"300", color:"#084c50ff" , fontSize:10 }}>Branch: { activeBranchID} </Text>


          <TouchableOpacity onPress={() => setShowNcModal(true)} style={{ backgroundColor:"rgba(229, 228, 228, 1)" , paddingHorizontal:20 , borderRadius:5 , paddingVertical:6  }}>
            <Text style={{ fontWeight:"700", color:"#084c50ff" }}>NCTECk⭐</Text>
          </TouchableOpacity>


        </View>



        <ImageBackground style={{ width: "100%", marginTop:10 }} source={require("./imgs/bg.jpg")}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => setCurrentPage("queue")}>
              <View style={styles.waterBubble}><Text style={styles.topIcon}>⏰</Text></View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setCurrentPage("washing")}>
              <View style={styles.waterBubble}><Text style={styles.topIcon}>🚿</Text></View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setCurrentPage("completed")}>
              <View style={styles.waterBubble}><Text style={styles.topIcon}>📝</Text></View>
            </TouchableOpacity>

               <TouchableOpacity onPress={() => setCurrentPage("supply")}>
              <View style={styles.waterBubble}><Text style={styles.topIcon}>🧴</Text></View>
            </TouchableOpacity>
          </View>
          
        </ImageBackground>

           <Text style={{ fontSize:16, paddingHorizontal:5, fontWeight:"bold" }}>
            Today / Hoy ({completedToday.length})
          </Text>

        <NcTeckModal visible={showNcModal} onClose={() => setShowNcModal(false)} />
      </View>

      {/* RENDER SCREENS */}
      <View style={styles.renderArea}>
        {!user && (
          <Text style={{ fontSize:16, fontWeight:"600" }}>
            Please log in to view content. / Por favor inicie sesión para ver el contenido.
          </Text>
        )}

        {user && currentPage === "queue" && (
          <EnEsperaScreen user={user} setCurrentPage={setCurrentPage}   activeBranchID={activeBranchID}
 />
        )}

        {user && currentPage === "washing" && <WashingScreen user={user}   activeBranchID={activeBranchID}
 />}

        {user && currentPage === "completed" && <CompletedScreen user={user}   activeBranchID={activeBranchID}
 />}
        {user && currentPage === "supply" && <RequestSupply user={user}   activeBranchID={activeBranchID}
 />}

        {user && currentPage === "dashboard" && (
          <EnEsperaScreen user={user} setCurrentPage={setCurrentPage}   activeBranchID={activeBranchID}
 />
        )}
      </View>

    </View>
  );
}

// ==============================
// 🔥 STYLES
// ==============================
const styles = StyleSheet.create({
  blockContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fee",
  },
  blockTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#c00",
    marginBottom: 10,
  },
  blockMsg: {
    fontSize: 16,
    color: "#900",
    textAlign: "center",
    marginBottom: 20,
  },
  blockBtn: {
    backgroundColor: "#0077ff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  blockBtnTxt: {
    color: "white",
    fontWeight: "800",
    fontSize: 16,
  },
  blockLogout: {
    marginTop: 15,
    color: "#444",
    textDecorationLine: "underline",
  },

  container: {
    flex: 1,
    backgroundColor: "#f8f2f2ff",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight + 10 : 10,
  },

  headerWrapper: { paddingBottom: 10 },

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

  iconButton: { alignItems: "center" },
  iconEmoji: { fontSize: 18, backgroundColor: "white", padding: 8, borderRadius: 100 },
  iconLabel: { fontSize: 9, fontWeight: "700", marginTop: 2, color: "#114E92" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
  },

  topIcon: { fontSize: 30 },

  renderArea: {
    flex: 1,
    marginTop: 0,
  },

  leftBox: { flexDirection: "row", alignItems: "center", gap: 10 },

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
    backgroundColor: "rgba(173, 216, 230, 0.35)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.7)",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
});
