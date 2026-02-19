import { create } from "zustand";
import {
    DashboardStats,
    getDashboardStats,
    initializeDatabase,
    seedDemoData,
} from "../db/DatabaseService";

interface AppState {
  isDbInitialized: boolean;
  dashboardStats: DashboardStats | null;
  loading: boolean;
  error: string | null;

  // Actions
  initializeApp: () => Promise<void>;
  fetchDashboardStats: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  isDbInitialized: false,
  dashboardStats: null,
  loading: false,
  error: null,

  initializeApp: async () => {
    set({ loading: true, error: null });
    try {
      await initializeDatabase();
      await seedDemoData();
      set({ isDbInitialized: true, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchDashboardStats: async () => {
    set({ loading: true, error: null });
    try {
      const stats = await getDashboardStats();
      set({ dashboardStats: stats, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },
}));
