import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Button, InputField } from "@/src/components";
import { ExpenseItem } from "@/src/db/DatabaseService";
import { useExpenseStore } from "@/src/store";
import { formatCurrency } from "@/src/utils/formatters";

export default function CreateExpenseScreen() {
  const router = useRouter();
  const { addExpense, loading } = useExpenseStore();

  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [notes, setNotes] = useState("");

  // Item form state
  const [itemName, setItemName] = useState("");
  const [itemQty, setItemQty] = useState("1");
  const [itemPrice, setItemPrice] = useState("");

  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const handleAddItem = () => {
    if (!itemName.trim()) {
      Alert.alert("Error", "Nama item harus diisi");
      return;
    }
    if (!itemPrice || parseFloat(itemPrice) <= 0) {
      Alert.alert("Error", "Harga harus lebih dari 0");
      return;
    }

    const qty = parseInt(itemQty) || 1;
    const price = parseFloat(itemPrice);
    const newItem: ExpenseItem = {
      name: itemName.trim(),
      qty,
      price,
      subtotal: qty * price,
    };

    setItems([...items, newItem]);
    setItemName("");
    setItemQty("1");
    setItemPrice("");
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      Alert.alert("Error", "Tambahkan minimal 1 item pengeluaran");
      return;
    }

    try {
      await addExpense(items, notes);
      Alert.alert("Sukses", "Pengeluaran berhasil dicatat", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Error", "Gagal mencatat pengeluaran");
    }
  };

  // Quick add suggestions
  const quickAddSuggestions = [
    { name: "Tepung Terigu", price: 15000 },
    { name: "Telur", price: 2500 },
    { name: "Gula Pasir", price: 18000 },
    { name: "Mentega", price: 25000 },
    { name: "Susu Kental Manis", price: 12000 },
    { name: "Coklat Bubuk", price: 35000 },
    { name: "Keju", price: 28000 },
    { name: "Gas LPG", price: 22000 },
  ];

  const handleQuickAdd = (suggestion: { name: string; price: number }) => {
    setItemName(suggestion.name);
    setItemPrice(suggestion.price.toString());
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-4">
        {/* Quick Add Suggestions */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-sm font-medium text-gray-500 mb-3">
            Tambah Cepat
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {quickAddSuggestions.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleQuickAdd(item)}
                className="bg-gray-100 px-3 py-2 rounded-lg"
              >
                <Text className="text-gray-700 text-sm">{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Add Item Form */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Tambah Item
          </Text>

          <InputField
            label="Nama Item"
            value={itemName}
            onChangeText={setItemName}
            placeholder="Contoh: Tepung Terigu"
          />

          <View className="flex-row gap-3">
            <View className="flex-1">
              <InputField
                label="Jumlah"
                value={itemQty}
                onChangeText={setItemQty}
                placeholder="1"
                keyboardType="numeric"
              />
            </View>
            <View className="flex-1">
              <InputField
                label="Harga"
                value={itemPrice}
                onChangeText={setItemPrice}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>

          {itemName && itemPrice && (
            <View className="bg-gray-50 rounded-lg p-3 mb-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Subtotal</Text>
                <Text className="font-bold text-gray-900">
                  {formatCurrency(
                    (parseInt(itemQty) || 0) * (parseFloat(itemPrice) || 0),
                  )}
                </Text>
              </View>
            </View>
          )}

          <Button
            title="Tambah Item"
            onPress={handleAddItem}
            variant="outline"
            icon="add-circle"
          />
        </View>

        {/* Items List */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Daftar Item ({items.length})
          </Text>

          {items.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="receipt-outline" size={48} color="#D1D5DB" />
              <Text className="text-gray-400 mt-2">Belum ada item</Text>
            </View>
          ) : (
            items.map((item, index) => (
              <View
                key={index}
                className="flex-row items-center justify-between py-3 border-b border-gray-100"
              >
                <View className="flex-1">
                  <Text className="font-medium text-gray-900">{item.name}</Text>
                  <Text className="text-sm text-gray-500">
                    {item.qty} x {formatCurrency(item.price)}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Text className="font-semibold text-gray-900 mr-3">
                    {formatCurrency(item.subtotal)}
                  </Text>
                  <TouchableOpacity onPress={() => handleRemoveItem(index)}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          {items.length > 0 && (
            <View className="border-t-2 border-gray-200 pt-4 mt-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-bold text-gray-900">Total</Text>
                <Text className="text-2xl font-bold text-red-600">
                  {formatCurrency(totalAmount)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Notes */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">Catatan</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Catatan tambahan (opsional)..."
            multiline
            numberOfLines={3}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 min-h-[80px]"
            placeholderTextColor="#9CA3AF"
            style={{ textAlignVertical: "top" }}
          />
        </View>

        {/* Submit Button */}
        <Button
          title="Simpan Pengeluaran"
          onPress={handleSubmit}
          loading={loading}
          icon="checkmark-circle"
          disabled={items.length === 0}
        />

        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
