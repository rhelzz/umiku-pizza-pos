import { create } from "zustand";
import {
    createExpense,
    deleteExpense,
    Expense,
    ExpenseItem,
    getAllExpenses,
    getExpensesByDateRange,
    getMonthlyExpenses,
} from "../db/DatabaseService";

interface ExpenseState {
  expenses: Expense[];
  loading: boolean;
  error: string | null;

  // Form State
  formItems: ExpenseItem[];
  formTotal: number;

  // Actions
  fetchExpenses: () => Promise<void>;
  addExpense: (items: ExpenseItem[], notes?: string) => Promise<number>;
  removeExpense: (id: number) => Promise<void>;
  getExpensesByRange: (
    startDate: string,
    endDate: string,
  ) => Promise<Expense[]>;
  getMonthlyTotal: (year: number, month: number) => Promise<number>;

  // Form Actions
  addFormItem: (item: ExpenseItem) => void;
  updateFormItem: (index: number, item: ExpenseItem) => void;
  removeFormItem: (index: number) => void;
  clearForm: () => void;
  calculateTotal: () => void;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loading: false,
  error: null,

  formItems: [],
  formTotal: 0,

  fetchExpenses: async () => {
    set({ loading: true, error: null });
    try {
      const expenses = await getAllExpenses();
      set({ expenses, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addExpense: async (items, notes) => {
    set({ loading: true, error: null });
    try {
      const id = await createExpense(items, notes);
      await get().fetchExpenses();
      get().clearForm();
      return id;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  removeExpense: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteExpense(id);
      await get().fetchExpenses();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  getExpensesByRange: async (startDate, endDate) => {
    try {
      return await getExpensesByDateRange(startDate, endDate);
    } catch (error) {
      set({ error: (error as Error).message });
      return [];
    }
  },

  getMonthlyTotal: async (year, month) => {
    try {
      return await getMonthlyExpenses(year, month);
    } catch (error) {
      set({ error: (error as Error).message });
      return 0;
    }
  },

  addFormItem: (item) => {
    const items = [...get().formItems, item];
    set({ formItems: items });
    get().calculateTotal();
  },

  updateFormItem: (index, item) => {
    const items = [...get().formItems];
    items[index] = item;
    set({ formItems: items });
    get().calculateTotal();
  },

  removeFormItem: (index) => {
    const items = get().formItems.filter((_, i) => i !== index);
    set({ formItems: items });
    get().calculateTotal();
  },

  clearForm: () => {
    set({
      formItems: [],
      formTotal: 0,
    });
  },

  calculateTotal: () => {
    const { formItems } = get();
    const total = formItems.reduce((sum, item) => sum + item.subtotal, 0);
    set({ formTotal: total });
  },
}));
