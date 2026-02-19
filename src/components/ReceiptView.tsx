import * as Sharing from "expo-sharing";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import ViewShot from "react-native-view-shot";
import { Order } from "../db/DatabaseService";
import {
    formatCurrency,
    formatDate,
    generateOrderNumber,
    getStatusLabel,
} from "../utils/formatters";

interface ReceiptViewProps {
  order: Order;
}

export interface ReceiptViewRef {
  capture: () => Promise<string>;
  share: () => Promise<void>;
}

export const ReceiptView = forwardRef<ReceiptViewRef, ReceiptViewProps>(
  ({ order }, ref) => {
    const viewShotRef = useRef<ViewShot>(null);

    useImperativeHandle(ref, () => ({
      capture: async () => {
        if (viewShotRef.current) {
          const uri = await viewShotRef.current.capture?.();
          return uri || "";
        }
        return "";
      },
      share: async () => {
        if (viewShotRef.current) {
          const uri = await viewShotRef.current.capture?.();
          if (uri && (await Sharing.isAvailableAsync())) {
            await Sharing.shareAsync(uri, {
              mimeType: "image/png",
              dialogTitle: "Bagikan Struk",
            });
          }
        }
      },
    }));

    const items = order.items || [];

    return (
      <ViewShot
        ref={viewShotRef}
        options={{ format: "png", quality: 1.0 }}
        style={styles.container}
      >
        <View style={styles.receipt}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.storeName}>MAMAH KUE</Text>
            <Text style={styles.storeTagline}>Kue Homemade Berkualitas</Text>
            <View style={styles.dividerDouble} />
          </View>

          {/* Order Info */}
          <View style={styles.section}>
            <View style={styles.row}>
              <Text style={styles.label}>No. Order</Text>
              <Text style={styles.value}>{generateOrderNumber(order.id!)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Tanggal</Text>
              <Text style={styles.value}>{formatDate(order.order_date!)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Pengambilan</Text>
              <Text style={[styles.value, styles.bold]}>
                {formatDate(order.pickup_date)}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Customer Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PELANGGAN</Text>
            <Text style={[styles.customerName, styles.bold]}>
              {order.customer_name}
            </Text>
            {order.customer_phone && (
              <Text style={styles.customerPhone}>{order.customer_phone}</Text>
            )}
          </View>

          <View style={styles.divider} />

          {/* Items */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DETAIL PESANAN</Text>
            <View style={styles.dividerDash} />

            {items.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.product_name}
                  </Text>
                  <Text style={styles.itemQty}>
                    {item.qty} x {formatCurrency(item.price_per_unit)}
                  </Text>
                </View>
                <Text style={styles.itemSubtotal}>
                  {formatCurrency(item.subtotal)}
                </Text>
              </View>
            ))}

            <View style={styles.dividerDash} />
          </View>

          {/* Totals */}
          <View style={styles.section}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>SUBTOTAL</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(order.total_amount)}
              </Text>
            </View>

            {order.dp_amount > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>DP DIBAYAR</Text>
                <Text style={[styles.totalValue, styles.greenText]}>
                  -{formatCurrency(order.dp_amount)}
                </Text>
              </View>
            )}

            <View style={styles.dividerDouble} />

            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, styles.bold, styles.largeText]}>
                {order.remaining_amount > 0 ? "SISA BAYAR" : "TOTAL"}
              </Text>
              <Text style={[styles.totalValue, styles.bold, styles.largeText]}>
                {formatCurrency(
                  order.remaining_amount > 0
                    ? order.remaining_amount
                    : order.total_amount,
                )}
              </Text>
            </View>
          </View>

          {/* Status */}
          <View style={styles.section}>
            <View style={styles.divider} />
            <View style={styles.statusRow}>
              <View style={styles.statusBox}>
                <Text style={styles.statusLabel}>Status Produksi</Text>
                <Text style={styles.statusValue}>
                  {getStatusLabel(order.status_production)}
                </Text>
              </View>
              <View style={styles.statusBox}>
                <Text style={styles.statusLabel}>Status Pembayaran</Text>
                <Text
                  style={[
                    styles.statusValue,
                    order.payment_status === "paid"
                      ? styles.greenText
                      : styles.redText,
                  ]}
                >
                  {getStatusLabel(order.payment_status)}
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.dividerDouble} />
            <Text style={styles.footerText}>Terima Kasih</Text>
            <Text style={styles.footerSubtext}>Atas Pesanan Anda</Text>
            <Text style={styles.footerNote}>
              Mohon simpan struk ini sebagai bukti pesanan
            </Text>
          </View>
        </View>
      </ViewShot>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
  },
  receipt: {
    backgroundColor: "white",
    padding: 20,
    minWidth: 300,
  },
  header: {
    alignItems: "center",
    marginBottom: 16,
  },
  storeName: {
    fontSize: 24,
    fontWeight: "bold",
    fontFamily: "monospace",
    letterSpacing: 4,
    color: "#1F2937",
  },
  storeTagline: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#D1D5DB",
    marginVertical: 12,
  },
  dividerDouble: {
    height: 3,
    backgroundColor: "#1F2937",
    marginVertical: 12,
  },
  dividerDash: {
    height: 1,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    marginVertical: 8,
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#6B7280",
    letterSpacing: 1,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    color: "#6B7280",
    fontFamily: "monospace",
  },
  value: {
    fontSize: 12,
    color: "#1F2937",
    fontFamily: "monospace",
  },
  bold: {
    fontWeight: "bold",
  },
  customerName: {
    fontSize: 14,
    color: "#1F2937",
  },
  customerPhone: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
    paddingVertical: 4,
  },
  itemInfo: {
    flex: 1,
    marginRight: 16,
  },
  itemName: {
    fontSize: 12,
    color: "#1F2937",
    fontWeight: "500",
    fontFamily: "monospace",
  },
  itemQty: {
    fontSize: 11,
    color: "#6B7280",
    fontFamily: "monospace",
    marginTop: 2,
  },
  itemSubtotal: {
    fontSize: 12,
    color: "#1F2937",
    fontFamily: "monospace",
    fontWeight: "500",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  totalLabel: {
    fontSize: 12,
    color: "#1F2937",
    fontFamily: "monospace",
  },
  totalValue: {
    fontSize: 12,
    color: "#1F2937",
    fontFamily: "monospace",
  },
  largeText: {
    fontSize: 16,
  },
  greenText: {
    color: "#059669",
  },
  redText: {
    color: "#DC2626",
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  statusBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  statusLabel: {
    fontSize: 10,
    color: "#6B7280",
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1F2937",
  },
  footer: {
    alignItems: "center",
    marginTop: 8,
  },
  footerText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
    marginTop: 8,
  },
  footerSubtext: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  footerNote: {
    fontSize: 9,
    color: "#9CA3AF",
    marginTop: 8,
    textAlign: "center",
  },
});

ReceiptView.displayName = "ReceiptView";

export default ReceiptView;
