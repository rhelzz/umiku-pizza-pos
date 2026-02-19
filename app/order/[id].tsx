import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { StatusModal } from "@/src/components";
import { ReceiptView, ReceiptViewRef } from "@/src/components/ReceiptView";
import { useOrderStore } from "@/src/store";
import {
    formatCurrency,
    formatDate,
    generateOrderNumber,
    getStatusColor,
    getStatusLabel,
    getUrgencyLabel,
    getUrgencyLevel,
} from "@/src/utils/formatters";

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

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const receiptRef = useRef<ReceiptViewRef>(null);
  const { currentOrder, getOrder, updateStatus, removeOrder, loading } =
    useOrderStore();
  const [showProductionModal, setShowProductionModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    if (id) {
      getOrder(parseInt(id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleShareReceipt = async () => {
    if (receiptRef.current) {
      setIsSharing(true);
      try {
        await receiptRef.current.share();
      } catch {
        Alert.alert("Error", "Gagal membagikan struk");
      }
      setIsSharing(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Hapus Pesanan",
      "Apakah Anda yakin ingin menghapus pesanan ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            await removeOrder(parseInt(id!));
            router.back();
          },
        },
      ],
    );
  };

  if (loading || !currentOrder) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#ef4444" />
      </View>
    );
  }

  const urgency = getUrgencyLevel(currentOrder.pickup_date);
  const items = currentOrder.items || [];

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* Header Card */}
        <View className="bg-white m-4 rounded-xl overflow-hidden shadow-sm">
          {/* Urgency Banner */}
          <View
            className={`px-4 py-2 ${urgency === "urgent" ? "bg-red-500" : urgency === "warning" ? "bg-yellow-500" : "bg-green-500"}`}
          >
            <Text className="text-white font-semibold text-center">
              {getUrgencyLabel(currentOrder.pickup_date)}
            </Text>
          </View>

          <View className="p-4">
            <Text className="text-gray-500 text-sm">
              {generateOrderNumber(currentOrder.id!)}
            </Text>
            <Text className="text-2xl font-bold text-gray-900 mt-1">
              {currentOrder.customer_name}
            </Text>
            {currentOrder.customer_phone && (
              <View className="flex-row items-center mt-1">
                <Ionicons name="call-outline" size={14} color="#6B7280" />
                <Text className="text-gray-500 ml-1">
                  {currentOrder.customer_phone}
                </Text>
              </View>
            )}

            {/* Dates */}
            <View className="flex-row mt-4">
              <View className="flex-1">
                <Text className="text-xs text-gray-500">Tanggal Order</Text>
                <Text className="text-sm font-medium text-gray-900">
                  {formatDate(currentOrder.order_date!)}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-500">Tanggal Ambil</Text>
                <Text className="text-sm font-bold text-primary-600">
                  {formatDate(currentOrder.pickup_date)}
                </Text>
              </View>
            </View>

            {/* Status */}
            <View className="flex-row gap-2 mt-4">
              <TouchableOpacity
                onPress={() => setShowProductionModal(true)}
                className={`flex-1 px-3 py-2 rounded-lg flex-row items-center justify-center ${getStatusColor(currentOrder.status_production)}`}
              >
                <Text className="font-medium mr-1">
                  {getStatusLabel(currentOrder.status_production)}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#374151" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowPaymentModal(true)}
                className={`flex-1 px-3 py-2 rounded-lg flex-row items-center justify-center ${getStatusColor(currentOrder.payment_status)}`}
              >
                <Text className="font-medium mr-1">
                  {getStatusLabel(currentOrder.payment_status)}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#374151" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Items Card */}
        <View className="bg-white mx-4 mb-4 rounded-xl p-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Detail Pesanan
          </Text>

          {items.map((item, index) => (
            <View
              key={index}
              className="flex-row items-center py-3 border-b border-gray-100"
            >
              <View className="flex-1">
                <Text className="font-medium text-gray-900">
                  {item.product_name}
                </Text>
                <Text className="text-sm text-gray-500">
                  {item.qty} x {formatCurrency(item.price_per_unit)}
                </Text>
              </View>
              <Text className="font-semibold text-gray-900">
                {formatCurrency(item.subtotal)}
              </Text>
            </View>
          ))}
        </View>

        {/* Payment Card */}
        <View className="bg-white mx-4 mb-4 rounded-xl p-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Pembayaran
          </Text>

          <View className="flex-row justify-between mb-2">
            <Text className="text-gray-600">Total</Text>
            <Text className="font-semibold text-gray-900">
              {formatCurrency(currentOrder.total_amount)}
            </Text>
          </View>

          {currentOrder.dp_amount > 0 && (
            <View className="flex-row justify-between mb-2">
              <Text className="text-gray-600">DP Dibayar</Text>
              <Text className="text-green-600">
                - {formatCurrency(currentOrder.dp_amount)}
              </Text>
            </View>
          )}

          <View className="border-t border-gray-200 pt-2 mt-2">
            <View className="flex-row justify-between">
              <Text className="font-medium text-gray-900">Sisa Pembayaran</Text>
              <Text
                className={`font-bold text-lg ${currentOrder.remaining_amount > 0 ? "text-red-600" : "text-green-600"}`}
              >
                {formatCurrency(currentOrder.remaining_amount)}
              </Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {currentOrder.notes && (
          <View className="bg-white mx-4 mb-4 rounded-xl p-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-900 mb-2">
              Catatan
            </Text>
            <Text className="text-gray-600">{currentOrder.notes}</Text>
          </View>
        )}

        {/* Actions */}
        <View className="mx-4 mb-4">
          <TouchableOpacity
            onPress={handleShareReceipt}
            disabled={isSharing}
            className="bg-green-500 rounded-xl py-4 flex-row items-center justify-center mb-3"
          >
            {isSharing ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="share-social" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">
                  Bagikan Struk ke WhatsApp
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDelete}
            className="bg-red-100 rounded-xl py-4 flex-row items-center justify-center"
          >
            <Ionicons name="trash" size={20} color="#EF4444" />
            <Text className="text-red-600 font-semibold ml-2">
              Hapus Pesanan
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hidden Receipt View for Capture */}
        <View style={{ position: "absolute", left: -1000, top: 0 }}>
          <ReceiptView ref={receiptRef} order={currentOrder} />
        </View>

        <View className="h-8" />
      </ScrollView>

      {/* Production Status Modal */}
      <StatusModal
        visible={showProductionModal}
        onClose={() => setShowProductionModal(false)}
        title="Update Status Produksi"
        options={PRODUCTION_STATUSES}
        currentValue={currentOrder.status_production}
        onSelect={async (value) => {
          await updateStatus(currentOrder.id!, value);
          await getOrder(currentOrder.id!);
        }}
      />

      {/* Payment Status Modal */}
      <StatusModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Update Status Pembayaran"
        options={PAYMENT_STATUSES}
        currentValue={currentOrder.payment_status}
        onSelect={async (value) => {
          await updateStatus(currentOrder.id!, undefined, value);
          await getOrder(currentOrder.id!);
        }}
      />
    </View>
  );
}
