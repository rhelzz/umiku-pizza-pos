import { Ionicons } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { OrderCard, StatusModal } from "@/src/components";
import { Order } from "@/src/db/DatabaseService";
import { useOrderStore } from "@/src/store";

const PRODUCTION_STATUSES = [
  { value: "pending", label: "Menunggu" },
  { value: "on_progress", label: "Dikerjakan" },
  { value: "finished", label: "Selesai" },
  { value: "delivered", label: "Diantar" },
];

const PAYMENT_STATUSES = [
  { value: "unpaid", label: "Belum Bayar" },
  { value: "dp_paid", label: "DP Dibayar" },
  { value: "paid", label: "Lunas" },
];

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Menunggu" },
  { key: "on_progress", label: "Dikerjakan" },
  { key: "finished", label: "Selesai" },
  { key: "delivered", label: "Diantar" },
];

export default function OrdersScreen() {
  const router = useRouter();
  const { orders, fetchOrders, updateStatus, loading } = useOrderStore();
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusModalType, setStatusModalType] = useState<
    "production" | "payment" | null
  >(null);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders]),
  );

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === "all") return true;
    return order.status_production === activeFilter;
  });

  const handleStatusChange = async (order: Order) => {
    setSelectedOrder(order);
    setStatusModalType("production");
  };

  const handleProductionStatusSelect = async (status: string) => {
    if (selectedOrder) {
      await updateStatus(selectedOrder.id!, status);
    }
  };

  const handlePaymentStatusSelect = async (status: string) => {
    if (selectedOrder) {
      await updateStatus(selectedOrder.id!, undefined, status);
    }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <OrderCard
      order={item}
      onPress={() => router.push(`/order/${item.id}` as Href)}
      onStatusChange={() => handleStatusChange(item)}
    />
  );

  return (
    <View className="flex-1 bg-gray-50">
      {/* Filter Tabs */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setActiveFilter(item.key)}
              className={`px-4 py-2 rounded-full mr-2 ${
                activeFilter === item.key ? "bg-primary-500" : "bg-gray-100"
              }`}
            >
              <Text
                className={`font-medium ${
                  activeFilter === item.key ? "text-white" : "text-gray-600"
                }`}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id!.toString()}
        renderItem={renderOrder}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchOrders}
            colors={["#ef4444"]}
          />
        }
        ListEmptyComponent={
          <View className="items-center py-12">
            <Ionicons name="receipt-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-400 mt-4 text-center">
              {activeFilter === "all"
                ? "Belum ada pesanan"
                : `Tidak ada pesanan ${FILTERS.find((f) => f.key === activeFilter)?.label.toLowerCase()}`}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push("/order/create" as Href)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-primary-500 rounded-full items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Production Status Modal */}
      <StatusModal
        visible={statusModalType === "production"}
        onClose={() => {
          setStatusModalType(null);
          setSelectedOrder(null);
        }}
        title="Update Status Produksi"
        options={PRODUCTION_STATUSES}
        currentValue={selectedOrder?.status_production || ""}
        onSelect={(value) => {
          handleProductionStatusSelect(value);
          setStatusModalType("payment");
        }}
      />

      {/* Payment Status Modal */}
      <StatusModal
        visible={statusModalType === "payment"}
        onClose={() => {
          setStatusModalType(null);
          setSelectedOrder(null);
        }}
        title="Update Status Pembayaran"
        options={PAYMENT_STATUSES}
        currentValue={selectedOrder?.payment_status || ""}
        onSelect={(value) => {
          handlePaymentStatusSelect(value);
          setStatusModalType(null);
          setSelectedOrder(null);
        }}
      />
    </View>
  );
}
