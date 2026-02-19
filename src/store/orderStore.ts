import { create } from "zustand";
import {
    Order,
    OrderItem,
    createOrder,
    deleteOrder,
    getAllOrders,
    getOrderById,
    getUrgentOrders,
    updateOrderStatus,
} from "../db/DatabaseService";

interface OrderFormItem {
  product_id: number;
  product_name: string;
  qty: number;
  price_per_unit: number;
  subtotal: number;
}

interface OrderState {
  orders: Order[];
  urgentOrders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  error: string | null;

  // Form State
  formItems: OrderFormItem[];
  formTotal: number;
  formDp: number;
  formRemaining: number;

  // Actions
  fetchOrders: () => Promise<void>;
  fetchUrgentOrders: () => Promise<void>;
  addOrder: (
    order: Omit<Order, "items">,
    items: OrderItem[],
  ) => Promise<number>;
  getOrder: (id: number) => Promise<Order | null>;
  updateStatus: (
    id: number,
    statusProduction?: string,
    paymentStatus?: string,
    dpAmount?: number,
  ) => Promise<void>;
  removeOrder: (id: number) => Promise<void>;

  // Form Actions
  addFormItem: (item: OrderFormItem) => void;
  updateFormItem: (index: number, item: OrderFormItem) => void;
  removeFormItem: (index: number) => void;
  setFormDp: (dp: number) => void;
  clearForm: () => void;
  calculateTotals: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  urgentOrders: [],
  currentOrder: null,
  loading: false,
  error: null,

  formItems: [],
  formTotal: 0,
  formDp: 0,
  formRemaining: 0,

  fetchOrders: async () => {
    set({ loading: true, error: null });
    try {
      const orders = await getAllOrders();
      set({ orders, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchUrgentOrders: async () => {
    try {
      const urgentOrders = await getUrgentOrders();
      set({ urgentOrders });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  addOrder: async (order, items) => {
    set({ loading: true, error: null });
    try {
      const id = await createOrder(order as Order, items);
      await get().fetchOrders();
      get().clearForm();
      return id;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  getOrder: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const order = await getOrderById(id);
      set({ currentOrder: order, loading: false });
      return order;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      return null;
    }
  },

  updateStatus: async (id, statusProduction, paymentStatus, dpAmount) => {
    set({ loading: true, error: null });
    try {
      await updateOrderStatus(id, statusProduction, paymentStatus, dpAmount);
      await get().fetchOrders();
      await get().fetchUrgentOrders();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  removeOrder: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteOrder(id);
      await get().fetchOrders();
      await get().fetchUrgentOrders();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  addFormItem: (item) => {
    const items = [...get().formItems, item];
    set({ formItems: items });
    get().calculateTotals();
  },

  updateFormItem: (index, item) => {
    const items = [...get().formItems];
    items[index] = item;
    set({ formItems: items });
    get().calculateTotals();
  },

  removeFormItem: (index) => {
    const items = get().formItems.filter((_, i) => i !== index);
    set({ formItems: items });
    get().calculateTotals();
  },

  setFormDp: (dp) => {
    set({ formDp: dp });
    get().calculateTotals();
  },

  clearForm: () => {
    set({
      formItems: [],
      formTotal: 0,
      formDp: 0,
      formRemaining: 0,
    });
  },

  calculateTotals: () => {
    const { formItems, formDp } = get();
    const total = formItems.reduce((sum, item) => sum + item.subtotal, 0);
    const remaining = total - formDp;
    set({ formTotal: total, formRemaining: remaining });
  },
}));
