import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";

import { Button, InputField } from "@/src/components";
import { useCustomerStore } from "@/src/store";

export default function CreateCustomerScreen() {
  const router = useRouter();
  const { addCustomer, loading } = useCustomerStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Nama pelanggan harus diisi");
      return;
    }

    try {
      await addCustomer({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });

      Alert.alert("Sukses", "Pelanggan berhasil ditambahkan", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Error", "Gagal menambahkan pelanggan");
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 p-4">
      <View className="bg-white rounded-xl p-4 mb-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Info Pelanggan
        </Text>

        <InputField
          label="Nama Pelanggan"
          value={name}
          onChangeText={setName}
          placeholder="Masukkan nama pelanggan"
          required
          icon="person-outline"
        />

        <InputField
          label="No. Telepon"
          value={phone}
          onChangeText={setPhone}
          placeholder="Contoh: 08123456789"
          keyboardType="phone-pad"
          icon="call-outline"
        />

        <InputField
          label="Alamat"
          value={address}
          onChangeText={setAddress}
          placeholder="Alamat lengkap (opsional)"
          multiline
          numberOfLines={3}
          icon="location-outline"
        />
      </View>

      <Button
        title="Simpan Pelanggan"
        onPress={handleSubmit}
        loading={loading}
        icon="checkmark-circle"
      />

      <View className="h-8" />
    </ScrollView>
  );
}
