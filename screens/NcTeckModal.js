// NcTeckModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Modal,
} from "react-native";

export default function NcTeckModal({ visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Built by NCTECK</Text>

          <Text style={styles.description}>
            This application was developed by NCTECK, a software studio 
            specialized in mobile apps, web platforms, business systems, 
            and custom digital solutions.
          </Text>

          {/* SECTION: PROJECT LINKS */}
          <View style={styles.section}>

            <TouchableOpacity
              onPress={() => Linking.openURL("https://washflowbyncteck.web.app")}
              style={styles.linkButton}
            >
              <Text style={styles.linkText}>WashFlow Admin</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL("https://nc-teck.com")}
              style={styles.linkButton}
            >
              <Text style={styles.linkText}>Official NCTECK Website</Text>
            </TouchableOpacity>
          </View>

          {/* WORK WITH US BUTTON */}
          <View style={{ marginTop: 20 }}>
            <Text style={styles.sectionTitle}>Want to work with us? / Trabajar con nosotros?</Text>

            <TouchableOpacity
              style={styles.workButton}
              onPress={() =>
                Linking.openURL(
                  "mailto:ncteckllc@gmail.com?subject=Work With NCTECK&body=Hello, I am interested in working with NCTECK."
                )
              }
            >
              <Text style={styles.workButtonText}>WorkWithUs — Contact Us</Text>
            </TouchableOpacity>
          </View>

          {/* CLOSE BUTTON */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "85%",
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 22,
    borderRadius: 18,
    elevation: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0A4C8C",
    textAlign: "center",
  },
  description: {
    marginTop: 12,
    fontSize: 14,
    color: "#333",
    textAlign: "center",
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0A4C8C",
    marginBottom: 8,
  },
  linkButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#E7F2FF",
    borderRadius: 10,
    marginBottom: 6,
  },
  linkText: {
    color: "#0A4C8C",
    fontSize: 14,
    fontWeight: "600",
  },
  workButton: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#0A4C8C",
  },
  workButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  closeBtn: {
    marginTop: 22,
    backgroundColor: "#ccc",
    paddingVertical: 10,
    borderRadius: 10,
  },
  closeText: {
    textAlign: "center",
    fontWeight: "700",
    color: "#333",
  },
});
