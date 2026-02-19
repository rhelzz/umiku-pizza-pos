import { Ionicons } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { OrderCard, StatCard } from "@/src/components";
import { useAppStore, useOrderStore } from "@/src/store";
import { formatCurrency } from "@/src/utils/formatters";

export default function DashboardScreen() {
  const router = useRouter();
  const { dashboardStats, fetchDashboardStats, loading } = useAppStore();
  const { fetchUrgentOrders, urgentOrders } = useOrderStore();

  const loadData = useCallback(async () => {
    await Promise.all([fetchDashboardStats(), fetchUrgentOrders()]);
  }, [fetchDashboardStats, fetchUrgentOrders]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const stats = dashboardStats || {
    monthlyRevenue: 0,
    monthlyExpenses: 0,
    estimatedProfit: 0,
    totalReceivables: 0,
    pendingOrders: 0,
    urgentOrders: [],
  };

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={loadData}
          colors={["#ef4444"]}
        />
      }
    >
      {/* Header */}
      <View className="bg-primary-500 px-4 pt-4 pb-8">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-white/80 text-sm">Selamat Datang,</Text>
            <Text className="text-white text-xl font-bold">Mamah Kue</Text>
          </View>
          <TouchableOpacity className="w-10 h-10 bg-white/20 rounded-full items-center justify-center">
            <Ionicons name="notifications-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => router.push("/order/create" as Href)}
            className="flex-1 bg-white rounded-xl p-4 flex-row items-center"
          >
            <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center mr-3">
              <Ionicons name="add-circle" size={24} color="#ef4444" />
            </View>
            <View>
              <Text className="font-semibold text-gray-900">Pesanan Baru</Text>
              <Text className="text-xs text-gray-500">Buat pre-order</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/expense/create" as Href)}
            className="flex-1 bg-white rounded-xl p-4 flex-row items-center"
          >
            <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center mr-3">
              <Ionicons name="receipt" size={24} color="#f97316" />
            </View>
            <View>
              <Text className="font-semibold text-gray-900">Pengeluaran</Text>
              <Text className="text-xs text-gray-500">Catat belanja</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Grid */}
      <View className="px-4 -mt-4">
        <View className="flex-row flex-wrap gap-3">
          <StatCard
            title="Omset Bulan Ini"
            value={formatCurrency(stats.monthlyRevenue)}
            icon="trending-up"
            iconColor="#10B981"
          />
          <StatCard
            title="Piutang Berjalan"
            value={formatCurrency(stats.totalReceivables)}
            icon="wallet"
            iconColor="#F59E0B"
          />
          <StatCard
            title="Pengeluaran"
            value={formatCurrency(stats.monthlyExpenses)}
            icon="receipt"
            iconColor="#EF4444"
          />
          <StatCard
            title="Est. Profit"
            value={formatCurrency(stats.estimatedProfit)}
            icon="bar-chart"
            iconColor="#6366F1"
            textColor={
              stats.estimatedProfit >= 0 ? "text-green-600" : "text-red-600"
            }
          />
        </View>
      </View>

      {/* Pending Orders Summary */}
      <View className="px-4 mt-6">
        <View className="bg-blue-50 rounded-xl p-4 flex-row items-center">
          <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mr-4">
            <Ionicons name="time" size={24} color="#3B82F6" />
          </View>
          <View className="flex-1">
            <Text className="text-2xl font-bold text-blue-600">
              {stats.pendingOrders}
            </Text>
            <Text className="text-sm text-blue-600/70">Pesanan Aktif</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/orders" as Href)}
            className="bg-blue-500 px-4 py-2 rounded-lg"
          >
            <Text className="text-white font-medium">Lihat</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Urgent Orders */}
      <View className="px-4 mt-6 mb-8">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text className="text-lg font-bold text-gray-900 ml-2">
              Pesanan Mendesak
            </Text>
          </View>
          <Text className="text-sm text-gray-500">
            {urgentOrders.length} pesanan
          </Text>
        </View>

        {urgentOrders.length === 0 ? (
          <View className="bg-white rounded-xl p-8 items-center">
            <Ionicons name="checkmark-circle" size={48} color="#10B981" />
            <Text className="text-gray-500 mt-2">
              Tidak ada pesanan mendesak
            </Text>
          </View>
        ) : (
          urgentOrders
            .slice(0, 5)
            .map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                compact
                onPress={() => router.push(`/order/${order.id}` as Href)}
              />
            ))
        )}

        {urgentOrders.length > 5 && (
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/orders" as Href)}
            className="bg-gray-100 rounded-lg p-3 items-center mt-2"
          >
            <Text className="text-gray-600 font-medium">
              Lihat {urgentOrders.length - 5} pesanan lainnya
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}
