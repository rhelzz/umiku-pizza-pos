import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Product } from "../db/DatabaseService";
import { formatCurrency, getProductTypeLabel } from "../utils/formatters";

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onEdit,
  onDelete,
  selectable = false,
  selected = false,
  onSelect,
}) => {
  const typeColor =
    product.type === "big"
      ? "bg-purple-100 text-purple-800"
      : "bg-blue-100 text-blue-800";

  return (
    <TouchableOpacity
      onPress={selectable ? onSelect : onPress}
      className={`bg-white rounded-xl p-4 mb-3 shadow-sm ${selected ? "border-2 border-primary-500" : "border border-gray-100"}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="font-bold text-lg text-gray-900">
              {product.name}
            </Text>
            <View className={`px-2 py-0.5 rounded ${typeColor}`}>
              <Text className="text-xs font-medium">
                {getProductTypeLabel(product.type)}
              </Text>
            </View>
          </View>

          {product.description && (
            <Text className="text-sm text-gray-500 mb-2">
              {product.description}
            </Text>
          )}

          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center">
              <Ionicons name="pricetag-outline" size={14} color="#6B7280" />
              <Text className="ml-1 text-sm font-semibold text-primary-600">
                {formatCurrency(product.price)}
              </Text>
              <Text className="text-xs text-gray-400">
                /{product.unit_default || "pcs"}
              </Text>
            </View>

            {product.min_order && product.min_order > 1 && (
              <View className="flex-row items-center">
                <Ionicons name="layers-outline" size={14} color="#6B7280" />
                <Text className="ml-1 text-xs text-gray-500">
                  Min. {product.min_order}
                </Text>
              </View>
            )}

            {product.estimated_time && (
              <View className="flex-row items-center">
                <Ionicons name="time-outline" size={14} color="#6B7280" />
                <Text className="ml-1 text-xs text-gray-500">
                  {product.estimated_time} hari
                </Text>
              </View>
            )}
          </View>
        </View>

        {selectable && (
          <View
            className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selected ? "bg-primary-500 border-primary-500" : "border-gray-300"}`}
          >
            {selected && <Ionicons name="checkmark" size={16} color="white" />}
          </View>
        )}

        {!selectable && (onEdit || onDelete) && (
          <View className="flex-row gap-2">
            {onEdit && (
              <TouchableOpacity
                onPress={onEdit}
                className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center"
              >
                <Ionicons name="pencil" size={16} color="#3B82F6" />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity
                onPress={onDelete}
                className="w-8 h-8 bg-red-100 rounded-full items-center justify-center"
              >
                <Ionicons name="trash" size={16} color="#EF4444" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default ProductCard;
