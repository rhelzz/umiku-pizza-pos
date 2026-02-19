import { Ionicons } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
    Alert,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { ExpenseCard } from "@/src/components";
import { Expense } from "@/src/db/DatabaseService";
import { useExpenseStore } from "@/src/store";
import { formatCurrency } from "@/src/utils/formatters";

export default function ExpensesScreen() {
  const router = useRouter();
  const { expenses, fetchExpenses, removeExpense, loading } = useExpenseStore();

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [fetchExpenses]),
  );

  // Calculate total for current month
  const now = new Date();
  const currentMonthExpenses = expenses.filter((e) => {
    const expenseDate = new Date(e.date!);
    return (
      expenseDate.getMonth() === now.getMonth() &&
      expenseDate.getFullYear() === now.getFullYear()
    );
  });
  const totalThisMonth = currentMonthExpenses.reduce(
    (sum, e) => sum + e.total_amount,
    0,
  );

  const handleDelete = (expense: Expense) => {
    Alert.alert(
      "Hapus Pengeluaran",
      "Apakah Anda yakin ingin menghapus pengeluaran ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => removeExpense(expense.id!),
        },
      ],
    );
  };

  const renderExpense = ({ item }: { item: Expense }) => (
    <ExpenseCard expense={item} onDelete={() => handleDelete(item)} />
  );

  return (
    <View className="flex-1 bg-gray-50">
      {/* Summary Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-gray-500 text-sm">Total Bulan Ini</Text>
            <Text className="text-2xl font-bold text-red-600">
              {formatCurrency(totalThisMonth)}
            </Text>
          </View>
          <View className="flex-row items-center bg-gray-100 px-3 py-2 rounded-lg">
            <Ionicons name="receipt-outline" size={18} color="#6B7280" />
            <Text className="ml-2 text-gray-600 font-medium">
              {currentMonthExpenses.length} transaksi
            </Text>
          </View>
        </View>
      </View>

      {/* Expenses List */}
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id!.toString()}
        renderItem={renderExpense}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchExpenses}
            colors={["#ef4444"]}
          />
        }
        ListEmptyComponent={
          <View className="items-center py-12">
            <Ionicons name="wallet-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-400 mt-4 text-center">
              Belum ada pengeluaran
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/expense/create" as Href)}
              className="mt-4 bg-primary-500 px-6 py-3 rounded-lg"
            >
              <Text className="text-white font-medium">Catat Pengeluaran</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push("/expense/create" as Href)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-primary-500 rounded-full items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}
