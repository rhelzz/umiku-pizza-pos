import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import {
    createNotification,
    getUrgentOrders,
    Order,
} from "../db/DatabaseService";
import { formatDate, getDaysUntilPickup } from "./formatters";

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const requestNotificationPermissions = async (): Promise<boolean> => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Notification permissions not granted");
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Umiku POS",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#EF4444",
    });
  }

  return true;
};

export const schedulePickupReminder = async (
  order: Order,
): Promise<string | null> => {
  try {
    const pickupDate = new Date(order.pickup_date);
    const reminderDate = new Date(pickupDate);
    reminderDate.setDate(reminderDate.getDate() - 1); // 1 day before
    reminderDate.setHours(9, 0, 0, 0); // At 9 AM

    // Only schedule if reminder is in the future
    if (reminderDate <= new Date()) {
      return null;
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: "📦 Pengingat Pesanan",
        body: `Pesanan untuk ${order.customer_name} harus diambil besok (${formatDate(order.pickup_date)})`,
        data: { orderId: order.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });

    // Save notification to database
    await createNotification({
      type: "pickup_reminder",
      message: `Pengingat: Pesanan ${order.customer_name} diambil ${formatDate(order.pickup_date)}`,
      order_id: order.id,
    });

    return identifier;
  } catch (error) {
    console.error("Error scheduling notification:", error);
    return null;
  }
};

export const scheduleDailyReminder = async (): Promise<void> => {
  try {
    // Cancel existing daily reminder
    await Notifications.cancelScheduledNotificationAsync("daily-reminder");

    // Schedule at 8 AM every day
    await Notifications.scheduleNotificationAsync({
      identifier: "daily-reminder",
      content: {
        title: "🍰 Selamat Pagi!",
        body: "Jangan lupa cek pesanan hari ini di Umiku POS",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 8,
        minute: 0,
      },
    });
  } catch (error) {
    console.error("Error scheduling daily reminder:", error);
  }
};

export const sendUrgentOrdersNotification = async (): Promise<void> => {
  try {
    const urgentOrders = await getUrgentOrders();

    if (urgentOrders.length === 0) return;

    const todayOrders = urgentOrders.filter(
      (o) => getDaysUntilPickup(o.pickup_date) === 0,
    );
    const tomorrowOrders = urgentOrders.filter(
      (o) => getDaysUntilPickup(o.pickup_date) === 1,
    );

    if (todayOrders.length > 0) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "⚠️ Pesanan Hari Ini!",
          body: `Ada ${todayOrders.length} pesanan yang harus selesai hari ini`,
          data: { type: "urgent_today" },
          sound: true,
        },
        trigger: null, // Send immediately
      });
    }

    if (tomorrowOrders.length > 0) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "📋 Pesanan Besok",
          body: `Ada ${tomorrowOrders.length} pesanan untuk besok`,
          data: { type: "urgent_tomorrow" },
          sound: true,
        },
        trigger: null,
      });
    }
  } catch (error) {
    console.error("Error sending urgent notifications:", error);
  }
};

export const cancelAllNotifications = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

export const getBadgeCount = async (): Promise<number> => {
  try {
    const urgentOrders = await getUrgentOrders();
    return urgentOrders.length;
  } catch {
    return 0;
  }
};

export const updateBadgeCount = async (): Promise<void> => {
  const count = await getBadgeCount();
  await Notifications.setBadgeCountAsync(count);
};

// Listener for notification responses
export const addNotificationResponseListener = (
  callback: (response: Notifications.NotificationResponse) => void,
): Notifications.Subscription => {
  return Notifications.addNotificationResponseReceivedListener(callback);
};

// Listener for incoming notifications
export const addNotificationReceivedListener = (
  callback: (notification: Notifications.Notification) => void,
): Notifications.Subscription => {
  return Notifications.addNotificationReceivedListener(callback);
};
