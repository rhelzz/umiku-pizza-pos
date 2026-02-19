import { create } from "zustand";
import {
    createCustomer,
    Customer,
    deleteCustomer,
    getAllCustomers,
    getCustomerById,
    searchCustomers,
    updateCustomer,
} from "../db/DatabaseService";

interface CustomerState {
  customers: Customer[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchCustomers: () => Promise<void>;
  addCustomer: (customer: Customer) => Promise<number>;
  editCustomer: (id: number, customer: Partial<Customer>) => Promise<void>;
  removeCustomer: (id: number) => Promise<void>;
  searchCustomer: (query: string) => Promise<Customer[]>;
  getCustomer: (id: number) => Promise<Customer | null>;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  loading: false,
  error: null,

  fetchCustomers: async () => {
    set({ loading: true, error: null });
    try {
      const customers = await getAllCustomers();
      set({ customers, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addCustomer: async (customer: Customer) => {
    set({ loading: true, error: null });
    try {
      const id = await createCustomer(customer);
      await get().fetchCustomers();
      return id;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  editCustomer: async (id: number, customer: Partial<Customer>) => {
    set({ loading: true, error: null });
    try {
      await updateCustomer(id, customer);
      await get().fetchCustomers();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  removeCustomer: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteCustomer(id);
      await get().fetchCustomers();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  searchCustomer: async (query: string) => {
    try {
      return await searchCustomers(query);
    } catch (error) {
      set({ error: (error as Error).message });
      return [];
    }
  },

  getCustomer: async (id: number) => {
    try {
      return await getCustomerById(id);
    } catch (error) {
      set({ error: (error as Error).message });
      return null;
    }
  },
}));
