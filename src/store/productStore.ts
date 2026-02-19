import { create } from "zustand";
import {
    Product,
    createProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    updateProduct,
} from "../db/DatabaseService";

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchProducts: () => Promise<void>;
  addProduct: (product: Product) => Promise<number>;
  editProduct: (id: number, product: Partial<Product>) => Promise<void>;
  removeProduct: (id: number) => Promise<void>;
  getProduct: (id: number) => Promise<Product | null>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const products = await getAllProducts();
      set({ products, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addProduct: async (product: Product) => {
    set({ loading: true, error: null });
    try {
      const id = await createProduct(product);
      await get().fetchProducts();
      return id;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  editProduct: async (id: number, product: Partial<Product>) => {
    set({ loading: true, error: null });
    try {
      await updateProduct(id, product);
      await get().fetchProducts();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  removeProduct: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteProduct(id);
      await get().fetchProducts();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  getProduct: async (id: number) => {
    try {
      return await getProductById(id);
    } catch (error) {
      set({ error: (error as Error).message });
      return null;
    }
  },
}));
