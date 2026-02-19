import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Href, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Button, ProductCard } from "@/src/components";
import { Customer, OrderItem, Product } from "@/src/db/DatabaseService";
import { useCustomerStore, useOrderStore, useProductStore } from "@/src/store";
import { formatCurrency, formatDate } from "@/src/utils/formatters";

export default function CreateOrderScreen() {
  const router = useRouter();
  const {
    addOrder,
    formItems,
    addFormItem,
    removeFormItem,
    formTotal,
    formDp,
    setFormDp,
    formRemaining,
    clearForm,
    loading,
  } = useOrderStore();
  const { fetchCustomers, searchCustomer } = useCustomerStore();
  const { products, fetchProducts } = useProductStore();

  // Form State
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [customerSearch, setCustomerSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [pickupDate, setPickupDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState("");
  const [dpAmount, setDpAmount] = useState("");

  // Product Selection Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productQty, setProductQty] = useState("1");

  useEffect(() => {
    fetchCustomers();
    fetchProducts();
    clearForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const dp = parseFloat(dpAmount) || 0;
    setFormDp(dp);
  }, [dpAmount, setFormDp]);

  const handleCustomerSearch = async (query: string) => {
    setCustomerSearch(query);
    if (query.length >= 2) {
      const results = await searchCustomer(query);
      setSearchResults(results);
      setShowCustomerSearch(true);
    } else {
      setSearchResults([]);
      setShowCustomerSearch(false);
    }
  };

  const selectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setShowCustomerSearch(false);
  };

  const handleAddProduct = () => {
    if (!selectedProduct) return;

    const qty = parseInt(productQty) || 1;
    if (qty < (selectedProduct.min_order || 1)) {
      Alert.alert(
        "Error",
        `Minimal pemesanan ${selectedProduct.min_order} ${selectedProduct.unit_default || "pcs"}`,
      );
      return;
    }

    const item = {
      product_id: selectedProduct.id!,
      product_name: selectedProduct.name,
      qty,
      price_per_unit: selectedProduct.price,
      subtotal: qty * selectedProduct.price,
    };

    addFormItem(item);
    setSelectedProduct(null);
    setProductQty("1");
    setShowProductModal(false);
  };

  const handleSubmit = async () => {
    if (!selectedCustomer) {
      Alert.alert("Error", "Pilih pelanggan terlebih dahulu");
      return;
    }

    if (formItems.length === 0) {
      Alert.alert("Error", "Tambahkan minimal 1 produk");
      return;
    }

    try {
      const paymentStatus: "unpaid" | "dp_paid" | "paid" =
        formDp > 0 ? "dp_paid" : "unpaid";
      const order = {
        customer_id: selectedCustomer.id!,
        pickup_date: pickupDate.toISOString(),
        status_production: "pending" as const,
        payment_status: paymentStatus,
        total_amount: formTotal,
        dp_amount: formDp,
        remaining_amount: formRemaining,
        notes,
      };

      const items: OrderItem[] = formItems.map((item) => ({
        product_id: item.product_id,
        qty: item.qty,
        price_per_unit: item.price_per_unit,
        subtotal: item.subtotal,
      }));

      await addOrder(order, items);
      Alert.alert("Sukses", "Pesanan berhasil dibuat", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Error", "Gagal membuat pesanan");
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-4">
        {/* Customer Section */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Pelanggan
          </Text>

          <View className="relative">
            <TextInput
              value={customerSearch}
              onChangeText={handleCustomerSearch}
              placeholder="Cari nama atau telepon..."
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity
              onPress={() => router.push("/customer/create" as Href)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <Ionicons name="person-add" size={20} color="#6366F1" />
            </TouchableOpacity>
          </View>

          {/* Search Results */}
          {showCustomerSearch && searchResults.length > 0 && (
            <View className="bg-white border border-gray-200 rounded-xl mt-2 overflow-hidden">
              {searchResults.map((customer) => (
                <TouchableOpacity
                  key={customer.id}
                  onPress={() => selectCustomer(customer)}
                  className="p-3 border-b border-gray-100"
                >
                  <Text className="font-medium text-gray-900">
                    {customer.name}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {customer.phone}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Selected Customer */}
          {selectedCustomer && (
            <View className="bg-primary-50 rounded-xl p-3 mt-3 flex-row items-center">
              <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center">
                <Ionicons name="person" size={20} color="#ef4444" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-semibold text-gray-900">
                  {selectedCustomer.name}
                </Text>
                <Text className="text-sm text-gray-500">
                  {selectedCustomer.phone}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setSelectedCustomer(null);
                  setCustomerSearch("");
                }}
              >
                <Ionicons name="close-circle" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Pickup Date */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Tanggal Pengambilan
          </Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 flex-row items-center justify-between"
          >
            <Text className="text-gray-900">{formatDate(pickupDate)}</Text>
            <Ionicons name="calendar" size={20} color="#6B7280" />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={pickupDate}
              mode="date"
              minimumDate={new Date()}
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (date) setPickupDate(date);
              }}
            />
          )}
        </View>

        {/* Products Section */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-gray-900">Produk</Text>
            <TouchableOpacity
              onPress={() => setShowProductModal(true)}
              className="bg-primary-500 px-4 py-2 rounded-lg flex-row items-center"
            >
              <Ionicons name="add" size={18} color="white" />
              <Text className="text-white font-medium ml-1">Tambah</Text>
            </TouchableOpacity>
          </View>

          {formItems.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="cube-outline" size={48} color="#D1D5DB" />
              <Text className="text-gray-400 mt-2">Belum ada produk</Text>
            </View>
          ) : (
            formItems.map((item, index) => (
              <View
                key={index}
                className="flex-row items-center justify-between py-3 border-b border-gray-100"
              >
                <View className="flex-1">
                  <Text className="font-medium text-gray-900">
                    {item.product_name}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {item.qty} x {formatCurrency(item.price_per_unit)}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Text className="font-semibold text-gray-900 mr-3">
                    {formatCurrency(item.subtotal)}
                  </Text>
                  <TouchableOpacity onPress={() => removeFormItem(index)}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Payment Section */}
        <View className="bg-white rounded-xl p-4 mb-4">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Pembayaran
          </Text>

          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-600">Total</Text>
            <Text className="text-lg font-bold text-gray-900">
              {formatCurrency(formTotal)}
            </Text>
          </View>

          <View className="mb-3">
            <Text className="text-sm text-gray-600 mb-2">DP (Uang Muka)</Text>
            <TextInput
              value={dpAmount}
              onChangeText={setDpAmount}
              placeholder="0"
              keyboardType="numeric"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View className="border-t border-gray-200 pt-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-gray-600 font-medium">Sisa Pembayaran</Text>
              <Text className="text-xl font-bold text-red-600">
                {formatCurrency(formRemaining)}
              </Text>
            </View>
          </View>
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
          title="Buat Pesanan"
          onPress={handleSubmit}
          loading={loading}
          icon="checkmark-circle"
        />

        <View className="h-8" />
      </ScrollView>

      {/* Product Selection Modal */}
      <Modal
        visible={showProductModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowProductModal(false)}
      >
        <View className="flex-1 bg-gray-50">
          <View className="bg-white px-4 py-4 flex-row items-center justify-between border-b border-gray-100">
            <Text className="text-lg font-bold text-gray-900">
              Pilih Produk
            </Text>
            <TouchableOpacity onPress={() => setShowProductModal(false)}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {selectedProduct ? (
            <View className="p-4">
              <ProductCard product={selectedProduct} />

              <View className="bg-white rounded-xl p-4 mt-4">
                <Text className="font-medium text-gray-700 mb-2">Jumlah</Text>
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={() => {
                      const qty = Math.max(
                        selectedProduct.min_order || 1,
                        (parseInt(productQty) || 1) - 1,
                      );
                      setProductQty(qty.toString());
                    }}
                    className="w-12 h-12 bg-gray-100 rounded-lg items-center justify-center"
                  >
                    <Ionicons name="remove" size={24} color="#374151" />
                  </TouchableOpacity>
                  <TextInput
                    value={productQty}
                    onChangeText={setProductQty}
                    keyboardType="numeric"
                    className="flex-1 text-center text-xl font-bold text-gray-900 mx-4"
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setProductQty(
                        ((parseInt(productQty) || 0) + 1).toString(),
                      )
                    }
                    className="w-12 h-12 bg-gray-100 rounded-lg items-center justify-center"
                  >
                    <Ionicons name="add" size={24} color="#374151" />
                  </TouchableOpacity>
                </View>

                <View className="mt-4 pt-4 border-t border-gray-100">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-gray-600">Subtotal</Text>
                    <Text className="text-xl font-bold text-primary-600">
                      {formatCurrency(
                        (parseInt(productQty) || 0) * selectedProduct.price,
                      )}
                    </Text>
                  </View>
                </View>

                <Button
                  title="Tambah ke Pesanan"
                  onPress={handleAddProduct}
                  icon="cart"
                />
              </View>

              <TouchableOpacity
                onPress={() => {
                  setSelectedProduct(null);
                  setProductQty("1");
                }}
                className="mt-4"
              >
                <Text className="text-center text-primary-500 font-medium">
                  Pilih Produk Lain
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={products}
              keyExtractor={(item) => item.id!.toString()}
              contentContainerStyle={{ padding: 16 }}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  selectable
                  onSelect={() => {
                    setSelectedProduct(item);
                    setProductQty((item.min_order || 1).toString());
                  }}
                />
              )}
              ListEmptyComponent={
                <View className="items-center py-12">
                  <Ionicons name="cube-outline" size={64} color="#D1D5DB" />
                  <Text className="text-gray-400 mt-4">Belum ada produk</Text>
                </View>
              }
            />
          )}
        </View>
      </Modal>
    </View>
  );
}
