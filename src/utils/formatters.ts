import {
    differenceInDays,
    format,
    isToday,
    isTomorrow,
    parseISO,
} from "date-fns";
import { id } from "date-fns/locale";

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy", { locale: id });
};

export const formatDateTime = (date: string | Date): string => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy HH:mm", { locale: id });
};

export const formatDateInput = (date: Date): string => {
  return format(date, "yyyy-MM-dd");
};

export const getDaysUntilPickup = (pickupDate: string): number => {
  const pickup = parseISO(pickupDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return differenceInDays(pickup, today);
};

export const getUrgencyLevel = (
  pickupDate: string,
): "urgent" | "warning" | "normal" => {
  const days = getDaysUntilPickup(pickupDate);
  if (days <= 0) return "urgent";
  if (days === 1) return "warning";
  return "normal";
};

export const getUrgencyLabel = (pickupDate: string): string => {
  const pickup = parseISO(pickupDate);
  if (isToday(pickup)) return "Hari Ini!";
  if (isTomorrow(pickup)) return "Besok";
  const days = getDaysUntilPickup(pickupDate);
  if (days < 0) return `Terlambat ${Math.abs(days)} hari`;
  return `${days} hari lagi`;
};

export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    pending: "Menunggu",
    on_progress: "Dikerjakan",
    finished: "Selesai",
    delivered: "Diantar",
    unpaid: "Belum Bayar",
    dp_paid: "DP Dibayar",
    remaining: "Sisa Bayar",
    paid: "Lunas",
  };
  return labels[status] || status;
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    pending: "bg-gray-200 text-gray-800",
    on_progress: "bg-blue-200 text-blue-800",
    finished: "bg-green-200 text-green-800",
    delivered: "bg-purple-200 text-purple-800",
    unpaid: "bg-red-200 text-red-800",
    dp_paid: "bg-yellow-200 text-yellow-800",
    remaining: "bg-orange-200 text-orange-800",
    paid: "bg-green-200 text-green-800",
  };
  return colors[status] || "bg-gray-200 text-gray-800";
};

export const getProductTypeLabel = (type: string): string => {
  return type === "big" ? "Kue Besar" : "Kue Kecil";
};

export const generateOrderNumber = (id: number): string => {
  return `ORD-${String(id).padStart(5, "0")}`;
};
