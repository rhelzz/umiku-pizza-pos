import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface StatCardProps {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  bgColor?: string;
  textColor?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  iconColor = "#6366F1",
  bgColor = "bg-white",
  textColor = "text-gray-900",
  trend,
  trendValue,
}) => {
  return (
    <View className={`${bgColor} rounded-xl p-4 shadow-sm flex-1 min-w-[45%]`}>
      <View className="flex-row items-center justify-between mb-2">
        <View
          className="w-10 h-10 rounded-full items-center justify-center"
          style={{ backgroundColor: `${iconColor}20` }}
        >
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        {trend && (
          <View className="flex-row items-center">
            <Ionicons
              name={
                trend === "up"
                  ? "trending-up"
                  : trend === "down"
                    ? "trending-down"
                    : "remove"
              }
              size={14}
              color={
                trend === "up"
                  ? "#10B981"
                  : trend === "down"
                    ? "#EF4444"
                    : "#6B7280"
              }
            />
            {trendValue && (
              <Text
                className={`text-xs ml-1 ${
                  trend === "up"
                    ? "text-green-600"
                    : trend === "down"
                      ? "text-red-600"
                      : "text-gray-500"
                }`}
              >
                {trendValue}
              </Text>
            )}
          </View>
        )}
      </View>
      <Text className="text-xs text-gray-500 mb-1">{title}</Text>
      <Text
        className={`text-lg font-bold ${textColor}`}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
};

export default StatCard;
