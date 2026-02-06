import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import React, { useState } from "react";

const ManpowerSkills = ({ ManpowerJobSkills, setManpowerJobSkills }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [skillText, setSkillText] = useState("");

  const saveSkill = () => {
    if (!skillText.trim()) {
      Alert.alert("Validation Error", "Skill description cannot be empty");
      return;
    }

    const newSkill = { JobSkill: skillText.trim() };

    setManpowerJobSkills((prev) => [...prev, newSkill]);

    setSkillText("");
    setModalVisible(false);
  };

  const deleteSkill = (index) => {
    Alert.alert("Confirm Delete", "Are you sure you want to remove this skill?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes",
        onPress: () => {
          setManpowerJobSkills((prev) => prev.filter((_, i) => i !== index));
        },
      },
    ]);
  };

  return (
    <View style={{ marginTop: 20 }}>
      {/* Add Skill Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Add Job Skill</Text>
      </TouchableOpacity>

      {/* List of Added Skills */}
      {ManpowerJobSkills.map((item, index) => (
        <View key={index} style={styles.card}>
          {/* Delete Icon */}
          <TouchableOpacity
            onPress={() => deleteSkill(index)}
            style={styles.deleteIcon}
          >
            <Text style={{ fontSize: 20 }}>❌</Text>
          </TouchableOpacity>

          <Text style={styles.text}>🎯 {item.JobSkill}</Text>
        </View>
      ))}

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Job Skill</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter job skill"
              placeholderTextColor="gray"
              value={skillText}
              onChangeText={setSkillText}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                onPress={() => {
                  setSkillText("");
                  setModalVisible(false);
                }}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#4CAF50" }]}
                onPress={saveSkill}
              >
                <Text style={{ color: "white" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ManpowerSkills;

const styles = StyleSheet.create({
  addButton: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  card: {
    marginTop: 12,
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e3e3e3",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  deleteIcon: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 10,
  },
  text: {
    fontSize: 16,
    color: "black",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    color: "black",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  modalBtn: {
    padding: 10,
    borderRadius: 8,
    width: "45%",
    alignItems: "center",
  },
});
