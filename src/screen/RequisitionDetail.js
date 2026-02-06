// ------------- RequisitionDetail.js ----------------

import {
  View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity
} from 'react-native';
import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
import { useNavigation } from "@react-navigation/native";
import { textcolor } from '../constants/color';

const RequisitionDetail = () => {
  const navigation = useNavigation();

  const [RequisitionTypesList, setRequisitionTypesList] = useState([]);
  const [ItemId, setItemId] = useState(null);
  const [ItemName, setItemName] = useState('');
  const [isFocus, setIsFocus] = useState(false);

  // Inputs
  const [Quantity, setQuantity] = useState('');
  const [UnitPrice, setUnitPrice] = useState('');
  const [Total, setTotal] = useState('');
  const [Description, setDescription] = useState('');

  useEffect(() => {
    fetchRequisitionTypes();
  }, []);

  const fetchRequisitionTypes = async () => {
    const token = await AsyncStorage.getItem("Token");
    const resp = await fetch(
      "https://hrptc.tranzol.com/api/RequisitionRequest/GetRequisitionTypesList",
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const result = await resp.json();

   const mapped = result.map(item => ({
  label: item.ItemName || "",
  value: item.Id || "",
})); 

setRequisitionTypesList(mapped);

  };

  // SAVE SINGLE ITEM
  const handleAdd = () => {
    if (!ItemId || !Quantity || !UnitPrice || !Description) {
      alert("Please fill all fields");
      return;
    }

    const newItem = {
      ItemId,
ItemName,
      Quantity: Number(Quantity),
      UnitPrice: Number(UnitPrice),
      Total: Number(Total),
      Description,
    };

    navigation.navigate("NewRequisition", { newItem }); // 👈 send to main page
  };

  return (
    <ScrollView style={styles.container}>
      {/* Dropdown */}
      <Text style={styles.label}>📌 Requisition Type *</Text>
      <Dropdown
       placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
         itemTextStyle={{color: 'black'}}
        style={styles.dropdown}
        data={RequisitionTypesList}
        search
        maxHeight={450}
        labelField="label"
        valueField="value"
        placeholder={!isFocus ? 'Select Type' :'.......'}
        value={ItemId}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={item => {
          setItemId(item.value);
          setItemName(item.label);
        }}
      />

      {/* Inputs */}
      <Text style={styles.label}>🔢 Quantity</Text>
      <TextInput
        style={styles.input}
        value={Quantity}
        keyboardType="numeric"
        onChangeText={(text) => {
          setQuantity(text);
          setTotal(String(Number(text) * Number(UnitPrice || 0)));
        }}
      />

      <Text style={styles.label}>💰 Unit Price</Text>
      <TextInput
        style={styles.input}
        value={UnitPrice}
        keyboardType="numeric"
        onChangeText={(text) => {
          setUnitPrice(text);
          setTotal(String(Number(text) * Number(Quantity || 0)));
        }}
      />

      <Text style={styles.label}>📊 Total</Text>
      <TextInput style={styles.input} value={Total} editable={false} />

      <Text style={styles.label}>📝 Description</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        multiline
        value={Description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={styles.button} onPress={handleAdd}>
        <Text style={styles.buttonText}>ADD DETAILS</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default RequisitionDetail;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#f7f7f7" },
  label: { fontSize: 14, marginTop: 12, marginBottom: 5, fontWeight: "600", color: "#333" },
   dropdown: {
    height: 52,
    width: '100%',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  input: {
    height: 50, borderWidth: 1, borderColor: "#ddd", borderRadius: 8,
    backgroundColor: "white", paddingHorizontal: 12, marginBottom: 10, color: "#333"
  },
  button: {
    height: 50, backgroundColor: "#0118D8", justifyContent: "center",
    alignItems: "center", borderRadius: 8, marginTop: 20
  },
  buttonText: { color: "white", fontSize: 18, fontWeight: "bold" },
    selectedTextStyle:{
      color : textcolor
    },
    placeholderStyle:{
    color: 'gray',
  }
});
