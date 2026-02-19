import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Order } from "../db/DatabaseService";
import {
    formatCurrency,
    formatDate,
    generateOrderNumber,
    getStatusColor,
    getStatusLabel,
    getUrgencyLabel,
    getUrgencyLevel,
} from "../utils/formatters";

interface OrderCardProps {
  order: Order;
  onPress?: () => void;
  onStatusChange?: () => void;
  compact?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onPress,
  onStatusChange,
  compact = false,
}) => {
  const urgency = getUrgencyLevel(order.pickup_date);
  const urgencyLabel = getUrgencyLabel(order.pickup_date);

  const urgencyBg = {
    urgent: "border-l-red-500 bg-red-50",
    warning: "border-l-yellow-500 bg-yellow-50",
    normal: "border-l-green-500 bg-white",
  };

  if (compact) {
    return (
      <TouchableOpacity
        onPress={onPress}
        className={`border-l-4 ${urgencyBg[urgency]} rounded-lg p-3 mb-2 shadow-sm`}
      >
        <View className="flex-row justify-between items-center">
          <View className="flex-1">
            <Text className="font-semibold text-gray-900" numberOfLines={1}>
              {order.customer_name}
            </Text>
            <Text className="text-xs text-gray-500">
              {formatDate(order.pickup_date)}
            </Text>
          </View>
          <View className="items-end">
            <Text
              className={`text-xs font-bold ${urgency === "urgent" ? "text-red-600" : urgency === "warning" ? "text-yellow-600" : "text-green-600"}`}
            >
              {urgencyLabel}
            </Text>
            <Text className="text-xs text-gray-500">
              {formatCurrency(order.total_amount)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      className={`border-l-4 ${urgencyBg[urgency]} rounded-xl p-4 mb-3 shadow-sm`}
    >
      {/* Header */}
      <View className="flex-row justify-between items-start mb-2">
        <View>
          <Text className="text-xs text-gray-500">
            {generateOrderNumber(order.id!)}
          </Text>
          <Text className="font-bold text-lg text-gray-900">
            {order.customer_name}
          </Text>
          {order.customer_phone && (
            <Text className="text-sm text-gray-500">
              {order.customer_phone}
            </Text>
          )}
        </View>
        <View
          className={`px-2 py-1 rounded ${urgency === "urgent" ? "bg-red-500" : urgency === "warning" ? "bg-yellow-500" : "bg-green-500"}`}
        >
          <Text className="text-xs font-bold text-white">{urgencyLabel}</Text>
        </View>
      </View>

      {/* Dates */}
      <View className="flex-row mb-3">
        <View className="flex-1">
          <Text className="text-xs text-gray-500">Tanggal Order</Text>
          <Text className="text-sm text-gray-700">
            {formatDate(order.order_date!)}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-xs text-gray-500">Tanggal Ambil</Text>
          <Text className="text-sm font-semibold text-gray-900">
            {formatDate(order.pickup_date)}
          </Text>
        </View>
      </View>

      {/* Status Tags */}
      <View className="flex-row gap-2 mb-3">
        <View
          className={`px-2 py-1 rounded ${getStatusColor(order.status_production)}`}
        >
          <Text className="text-xs font-medium">
            {getStatusLabel(order.status_production)}
          </Text>
        </View>
        <View
          className={`px-2 py-1 rounded ${getStatusColor(order.payment_status)}`}
        >
          <Text className="text-xs font-medium">
            {getStatusLabel(order.payment_status)}
          </Text>
        </View>
      </View>

      {/* Financial Info */}
      <View className="border-t border-gray-200 pt-3">
        <View className="flex-row justify-between mb-1">
          <Text className="text-sm text-gray-500">Total</Text>
          <Text className="text-sm font-semibold text-gray-900">
            {formatCurrency(order.total_amount)}
          </Text>
        </View>
        {order.dp_amount > 0 && (
          <View className="flex-row justify-between mb-1">
            <Text className="text-sm text-gray-500">DP</Text>
            <Text className="text-sm text-green-600">
              - {formatCurrency(order.dp_amount)}
            </Text>
          </View>
        )}
        {order.remaining_amount > 0 && (
          <View className="flex-row justify-between">
            <Text className="text-sm font-medium text-gray-700">Sisa</Text>
            <Text className="text-sm font-bold text-red-600">
              {formatCurrency(order.remaining_amount)}
            </Text>
          </View>
        )}
      </View>

      {/* Action Footer */}
      {onStatusChange && (
        <TouchableOpacity
          onPress={onStatusChange}
          className="flex-row items-center justify-center mt-3 pt-3 border-t border-gray-200"
        >
          <Ionicons name="refresh-outline" size={16} color="#6B7280" />
          <Text className="ml-1 text-sm text-gray-500">Update Status</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

export default OrderCard;
