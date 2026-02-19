import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Modal,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { getStatusColor, getStatusLabel } from "../utils/formatters";

interface StatusOption {
  value: string;
  label: string;
}

interface StatusModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: StatusOption[];
  currentValue: string;
  onSelect: (value: string) => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  visible,
  onClose,
  title,
  options,
  currentValue,
  onSelect,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-2xl w-full max-w-sm overflow-hidden">
              {/* Header */}
              <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
                <Text className="text-lg font-bold text-gray-900">{title}</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Options */}
              <View className="p-2">
                {options.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => {
                      onSelect(option.value);
                      onClose();
                    }}
                    className={`flex-row items-center justify-between p-4 rounded-xl mb-1 ${
                      currentValue === option.value ? "bg-primary-50" : ""
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View
                        className={`px-3 py-1 rounded-full ${getStatusColor(option.value)}`}
                      >
                        <Text className="text-sm font-medium">
                          {getStatusLabel(option.value)}
                        </Text>
                      </View>
                    </View>
                    {currentValue === option.value && (
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#6366F1"
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default StatusModal;
