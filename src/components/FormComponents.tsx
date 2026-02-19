import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric" | "email-address" | "phone-pad";
  multiline?: boolean;
  numberOfLines?: number;
  error?: string;
  required?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  editable?: boolean;
  onIconPress?: () => void;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  multiline = false,
  numberOfLines = 1,
  error,
  required = false,
  icon,
  editable = true,
  onIconPress,
}) => {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <Text className="text-red-500"> *</Text>}
      </Text>
      <View className="relative">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={editable}
          className={`bg-white border rounded-xl px-4 py-3 text-gray-900 ${
            error ? "border-red-500" : "border-gray-200"
          } ${icon ? "pr-12" : ""} ${multiline ? "min-h-[100px] text-top" : ""} ${
            !editable ? "bg-gray-100" : ""
          }`}
          style={{ textAlignVertical: multiline ? "top" : "center" }}
        />
        {icon && (
          <TouchableOpacity
            onPress={onIconPress}
            disabled={!onIconPress}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <Ionicons name={icon} size={20} color="#6B7280" />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text className="text-xs text-red-500 mt-1">{error}</Text>}
    </View>
  );
};

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  disabled = false,
  loading = false,
  fullWidth = true,
}) => {
  const variants = {
    primary: "bg-primary-500",
    secondary: "bg-gray-500",
    danger: "bg-red-500",
    outline: "bg-transparent border-2 border-primary-500",
  };

  const textColors = {
    primary: "text-white",
    secondary: "text-white",
    danger: "text-white",
    outline: "text-primary-500",
  };

  const sizes = {
    sm: "py-2 px-3",
    md: "py-3 px-4",
    lg: "py-4 px-6",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center rounded-xl ${variants[variant]} ${sizes[size]} ${
        fullWidth ? "w-full" : ""
      } ${disabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <Text
          className={`font-semibold ${textColors[variant]} ${textSizes[size]}`}
        >
          Loading...
        </Text>
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={size === "sm" ? 16 : size === "md" ? 18 : 20}
              color={variant === "outline" ? "#6366F1" : "white"}
              style={{ marginRight: 8 }}
            />
          )}
          <Text
            className={`font-semibold ${textColors[variant]} ${textSizes[size]}`}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default { InputField, Button };
