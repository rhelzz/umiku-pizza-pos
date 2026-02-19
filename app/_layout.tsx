import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import "react-native-reanimated";
import "../global.css";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/src/store";
import {
    requestNotificationPermissions,
    scheduleDailyReminder,
} from "@/src/utils/notifications";

export const unstable_settings = {
  anchor: "(tabs)",
};

function LoadingScreen() {
  return (
    <View className="flex-1 bg-white items-center justify-center">
      <Text className="text-2xl font-bold text-primary-500 mb-4">
        Umiku POS
      </Text>
      <ActivityIndicator size="large" color="#ef4444" />
      <Text className="text-gray-500 mt-4">Memuat aplikasi...</Text>
    </View>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { initializeApp, isDbInitialized, loading } = useAppStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await initializeApp();
      // Initialize notifications
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        await scheduleDailyReminder();
      }
      setIsReady(true);
    };
    init();
  }, []);

  if (!isReady) {
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="order/create"
          options={{
            title: "Buat Pesanan Baru",
            headerTintColor: "#ef4444",
          }}
        />
        <Stack.Screen
          name="order/[id]"
          options={{
            title: "Detail Pesanan",
            headerTintColor: "#ef4444",
          }}
        />
        <Stack.Screen
          name="product/create"
          options={{
            title: "Tambah Produk",
            headerTintColor: "#ef4444",
          }}
        />
        <Stack.Screen
          name="product/[id]"
          options={{
            title: "Edit Produk",
            headerTintColor: "#ef4444",
          }}
        />
        <Stack.Screen
          name="expense/create"
          options={{
            title: "Catat Pengeluaran",
            headerTintColor: "#ef4444",
          }}
        />
        <Stack.Screen
          name="customer/create"
          options={{
            title: "Tambah Pelanggan",
            headerTintColor: "#ef4444",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
