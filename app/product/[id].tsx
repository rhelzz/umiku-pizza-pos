import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { Button, InputField } from "@/src/components";
import { useProductStore } from "@/src/store";

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getProduct, editProduct, removeProduct, loading } = useProductStore();

  const [name, setName] = useState("");
  const [type, setType] = useState<"big" | "small">("big");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("1");
  const [minOrder, setMinOrder] = useState("1");
  const [customQtyAllowed, setCustomQtyAllowed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadProduct = async () => {
    if (id) {
      const product = await getProduct(parseInt(id));
      if (product) {
        setName(product.name);
        setType(product.type);
        setPrice(product.price.toString());
        setDescription(product.description || "");
        setEstimatedTime((product.estimated_time || 1).toString());
        setMinOrder((product.min_order || 1).toString());
        setCustomQtyAllowed(product.custom_qty_allowed || false);
      }
      setIsLoading(false);
    }
  };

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
      await editProduct(parseInt(id!), {
        name: name.trim(),
        type,
        price: parseFloat(price),
        description: description.trim(),
        estimated_time: parseInt(estimatedTime) || 1,
        min_order: parseInt(minOrder) || 1,
        custom_qty_allowed: customQtyAllowed,
      });

      Alert.alert("Sukses", "Produk berhasil diperbarui", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Error", "Gagal memperbarui produk");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Hapus Produk",
      "Apakah Anda yakin ingin menghapus produk ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            await removeProduct(parseInt(id!));
            router.back();
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#ef4444" />
      </View>
    );
  }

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

      {/* Settings */}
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
        title="Simpan Perubahan"
        onPress={handleSubmit}
        loading={loading}
        icon="checkmark-circle"
      />

      {/* Delete Button */}
      <TouchableOpacity
        onPress={handleDelete}
        className="bg-red-100 rounded-xl py-4 flex-row items-center justify-center mt-3"
      >
        <Ionicons name="trash" size={20} color="#EF4444" />
        <Text className="text-red-600 font-semibold ml-2">Hapus Produk</Text>
      </TouchableOpacity>

      <View className="h-8" />
    </ScrollView>
  );
}
