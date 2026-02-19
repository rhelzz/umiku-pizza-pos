import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

import { Button, InputField } from "@/src/components";
import { useProductStore } from "@/src/store";

export default function CreateProductScreen() {
  const router = useRouter();
  const { addProduct, loading } = useProductStore();

  const [name, setName] = useState("");
  const [type, setType] = useState<"big" | "small">("big");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("1");
  const [minOrder, setMinOrder] = useState("1");
  const [customQtyAllowed, setCustomQtyAllowed] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Nama produk harus diisi");
      return;
    }
    if (!price || parseFloat(price) <= 0) {
      Alert.alert("Error", "Harga harus lebih dari 0");
      return;
    }

    try {
      await addProduct({
        name: name.trim(),
        type,
        price: parseFloat(price),
        description: description.trim(),
        estimated_time: parseInt(estimatedTime) || 1,
        min_order: parseInt(minOrder) || 1,
        unit_default: "pcs",
        custom_qty_allowed: customQtyAllowed,
      });

      Alert.alert("Sukses", "Produk berhasil ditambahkan", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Error", "Gagal menambahkan produk");
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 p-4">
      {/* Type Selection */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Tipe Produk
        </Text>
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => setType("big")}
            className={`flex-1 p-4 rounded-xl border-2 ${
              type === "big"
                ? "border-primary-500 bg-primary-50"
                : "border-gray-200"
            }`}
          >
            <View
              className={`w-12 h-12 rounded-full items-center justify-center mb-2 ${
                type === "big" ? "bg-primary-100" : "bg-gray-100"
              }`}
            >
              <Ionicons
                name="cube"
                size={24}
                color={type === "big" ? "#ef4444" : "#6B7280"}
              />
            </View>
            <Text
              className={`font-semibold ${type === "big" ? "text-primary-600" : "text-gray-600"}`}
            >
              Kue Besar
            </Text>
            <Text className="text-xs text-gray-500">Dijual per pcs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setType("small")}
            className={`flex-1 p-4 rounded-xl border-2 ${
              type === "small"
                ? "border-primary-500 bg-primary-50"
                : "border-gray-200"
            }`}
          >
            <View
              className={`w-12 h-12 rounded-full items-center justify-center mb-2 ${
                type === "small" ? "bg-primary-100" : "bg-gray-100"
              }`}
            >
              <Ionicons
                name="layers"
                size={24}
                color={type === "small" ? "#ef4444" : "#6B7280"}
              />
            </View>
            <Text
              className={`font-semibold ${type === "small" ? "text-primary-600" : "text-gray-600"}`}
            >
              Kue Kecil
            </Text>
            <Text className="text-xs text-gray-500">
              Dijual dalam jumlah banyak
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Basic Info */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Informasi Produk
        </Text>

        <InputField
          label="Nama Produk"
          value={name}
          onChangeText={setName}
          placeholder="Contoh: Kue Lapis Legit"
          required
        />

        <InputField
          label="Harga"
          value={price}
          onChangeText={setPrice}
          placeholder="0"
          keyboardType="numeric"
          required
          icon="cash-outline"
        />

        <InputField
          label="Deskripsi"
          value={description}
          onChangeText={setDescription}
          placeholder="Deskripsi produk (opsional)"
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Additional Settings */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Pengaturan Tambahan
        </Text>

        <InputField
          label="Estimasi Waktu Pembuatan (hari)"
          value={estimatedTime}
          onChangeText={setEstimatedTime}
          placeholder="1"
          keyboardType="numeric"
          icon="time-outline"
        />

        <InputField
          label="Minimal Pemesanan"
          value={minOrder}
          onChangeText={setMinOrder}
          placeholder="1"
          keyboardType="numeric"
          icon="layers-outline"
        />

        {type === "small" && (
          <TouchableOpacity
            onPress={() => setCustomQtyAllowed(!customQtyAllowed)}
            className="flex-row items-center justify-between py-3 border-t border-gray-100"
          >
            <View>
              <Text className="font-medium text-gray-900">Jumlah Custom</Text>
              <Text className="text-sm text-gray-500">
                Izinkan pelanggan menentukan jumlah sesuai keinginan
              </Text>
            </View>
            <View
              className={`w-12 h-6 rounded-full p-1 ${customQtyAllowed ? "bg-primary-500" : "bg-gray-300"}`}
            >
              <View
                className={`w-4 h-4 rounded-full bg-white ${customQtyAllowed ? "ml-auto" : ""}`}
              />
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Submit Button */}
      <Button
        title="Simpan Produk"
        onPress={handleSubmit}
        loading={loading}
        icon="checkmark-circle"
      />

      <View className="h-8" />
    </ScrollView>
  );
}
