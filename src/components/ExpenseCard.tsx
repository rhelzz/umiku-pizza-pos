import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Expense } from "../db/DatabaseService";
import { formatCurrency, formatDate } from "../utils/formatters";

interface ExpenseCardProps {
  expense: Expense;
  onPress?: () => void;
  onDelete?: () => void;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  expense,
  onPress,
  onDelete,
}) => {
  const items = expense.items || [];

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
    >
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center">
            <Ionicons name="receipt-outline" size={20} color="#EF4444" />
          </View>
          <View className="ml-3">
            <Text className="text-xs text-gray-500">
              {formatDate(expense.date!)}
            </Text>
            <Text className="font-bold text-lg text-red-600">
              {formatCurrency(expense.total_amount)}
            </Text>
          </View>
        </View>
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            className="w-8 h-8 bg-red-100 rounded-full items-center justify-center"
          >
            <Ionicons name="trash" size={16} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      {/* Items Preview */}
      <View className="border-t border-gray-100 pt-3">
        <Text className="text-xs text-gray-500 mb-2">
          {items.length} item{items.length > 1 ? "s" : ""}
        </Text>
        {items.slice(0, 3).map((item, index) => (
          <View key={index} className="flex-row justify-between mb-1">
            <Text className="text-sm text-gray-600">
              {item.name} x{item.qty}
            </Text>
            <Text className="text-sm text-gray-900">
              {formatCurrency(item.subtotal)}
            </Text>
          </View>
        ))}
        {items.length > 3 && (
          <Text className="text-xs text-gray-400 text-center mt-1">
            +{items.length - 3} item lainnya
          </Text>
        )}
      </View>

      {expense.notes && (
        <View className="mt-2 pt-2 border-t border-gray-100">
          <Text className="text-xs text-gray-400">{expense.notes}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ExpenseCard;
