import { Ionicons } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
    Alert,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { ProductCard } from "@/src/components";
import { Product } from "@/src/db/DatabaseService";
import { useProductStore } from "@/src/store";

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "big", label: "Kue Besar" },
  { key: "small", label: "Kue Kecil" },
];

export default function ProductsScreen() {
  const router = useRouter();
  const { products, fetchProducts, removeProduct, loading } = useProductStore();
  const [activeFilter, setActiveFilter] = useState("all");

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [fetchProducts]),
  );

  const filteredProducts = products.filter((product) => {
    if (activeFilter === "all") return true;
    return product.type === activeFilter;
  });

  const handleDelete = (product: Product) => {
    Alert.alert(
      "Hapus Produk",
      `Apakah Anda yakin ingin menghapus "${product.name}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => removeProduct(product.id!),
        },
      ],
    );
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      onPress={() => router.push(`/product/${item.id}` as Href)}
      onEdit={() => router.push(`/product/${item.id}` as Href)}
      onDelete={() => handleDelete(item)}
    />
  );

  return (
    <View className="flex-1 bg-gray-50">
      {/* Filter Tabs */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <View className="flex-row">
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setActiveFilter(filter.key)}
              className={`px-4 py-2 rounded-full mr-2 ${
                activeFilter === filter.key ? "bg-primary-500" : "bg-gray-100"
              }`}
            >
              <Text
                className={`font-medium ${
                  activeFilter === filter.key ? "text-white" : "text-gray-600"
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Products List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id!.toString()}
        renderItem={renderProduct}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchProducts}
            colors={["#ef4444"]}
          />
        }
        ListEmptyComponent={
          <View className="items-center py-12">
            <Ionicons name="cube-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-400 mt-4 text-center">
              {activeFilter === "all"
                ? "Belum ada produk"
                : `Tidak ada produk ${FILTERS.find((f) => f.key === activeFilter)?.label.toLowerCase()}`}
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/product/create" as Href)}
              className="mt-4 bg-primary-500 px-6 py-3 rounded-lg"
            >
              <Text className="text-white font-medium">Tambah Produk</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push("/product/create" as Href)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-primary-500 rounded-full items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}
