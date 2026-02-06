// ManpowerJobDetails.js

import React from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { textcolor } from "../constants/color";

const ManpowerJobDetails = ({
  data,
  modalVisible,
  setModalVisible,
  jobDescription,
  setJobDescription,
  addJobDetail,
  deleteJobDetail,
}) => {
  const confirmDelete = (id) => {
    Alert.alert(
      "Remove",
      "Are you sure you want to remove this?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes", onPress: () => deleteJobDetail(id) },
      ]
    );
  };

  return (
    <View style={{ padding: 15 }}>
      {/* Add Button */}
      <TouchableOpacity
        style={{
          backgroundColor: "#3A78F2",
          padding: 12,
          borderRadius: 10,
          alignItems: "center",
          marginBottom: 20,
        }}
        onPress={() => setModalVisible(true)}
      >
        <Text style={{ color: "#fff", fontSize: 16 }}>Add Job Description</Text>
      </TouchableOpacity>

      {/* List */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "#fff",
              padding: 12,
              borderRadius: 10,
              marginBottom: 12,
              elevation: 3,
              position: "relative",
            }}
          >
            {/* Delete Icon */}
            <TouchableOpacity
              onPress={() => confirmDelete(item.id)}
              style={{ position: "absolute", right: 10, top: 10 }}
            >
              <Icon name="delete" size={24} color="red" />
            </TouchableOpacity>

            <Text style={{ fontSize: 16, color: textcolor }}>{item.JobDescription}</Text>
          </View>
        )}
      />

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: "#fff",
              padding: 20,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontSize: 18, marginBottom: 10, fontWeight: "bold" }}>
              Add Job Description
            </Text>

            <TextInput
              placeholder="Enter job description"
              value={jobDescription}
              onChangeText={setJobDescription}
              style={{
                borderWidth: 1,
                borderColor: "#ccc",
                padding: 10,
                borderRadius: 8,
                textAlignVertical: "top",
                height: 100,
              }}
              multiline
            />

            <TouchableOpacity
              onPress={addJobDetail}
              style={{
                backgroundColor: "#3A78F2",
                padding: 12,
                borderRadius: 10,
                alignItems: "center",
                marginTop: 15,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 16 }}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={{
                padding: 12,
                borderRadius: 10,
                alignItems: "center",
                marginTop: 10,
                backgroundColor: "#ddd",
              }}
            >
              <Text style={{ fontSize: 16 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ManpowerJobDetails;
