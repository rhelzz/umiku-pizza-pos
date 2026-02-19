import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) return db;
  db = await SQLite.openDatabaseAsync("umiku_pos.db");
  return db;
};

export const initializeDatabase = async (): Promise<void> => {
  const database = await getDatabase();

  // Create products table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT CHECK(type IN ('big', 'small')) NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      estimated_time INTEGER DEFAULT 1,
      min_order INTEGER DEFAULT 1,
      unit_default TEXT DEFAULT 'pcs',
      custom_qty_allowed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create customers table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create orders table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      order_date TEXT DEFAULT CURRENT_TIMESTAMP,
      pickup_date TEXT NOT NULL,
      status_production TEXT CHECK(status_production IN ('pending', 'on_progress', 'finished', 'delivered')) DEFAULT 'pending',
      payment_status TEXT CHECK(payment_status IN ('unpaid', 'dp_paid', 'remaining', 'paid')) DEFAULT 'unpaid',
      total_amount REAL DEFAULT 0,
      dp_amount REAL DEFAULT 0,
      remaining_amount REAL DEFAULT 0,
      notes TEXT,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );
  `);

  // Create order_items table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      price_per_unit REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  // Create expenses table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT DEFAULT CURRENT_TIMESTAMP,
      total_amount REAL NOT NULL,
      items_json TEXT NOT NULL,
      notes TEXT
    );
  `);

  // Create notifications table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      date TEXT DEFAULT CURRENT_TIMESTAMP,
      is_read INTEGER DEFAULT 0,
      order_id INTEGER,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );
  `);

  console.log("Database initialized successfully!");
};

// ============ PRODUCTS CRUD ============
export interface Product {
  id?: number;
  name: string;
  type: "big" | "small";
  price: number;
  description?: string;
  estimated_time?: number;
  min_order?: number;
  unit_default?: string;
  custom_qty_allowed?: boolean;
}

export const createProduct = async (product: Product): Promise<number> => {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO products (name, type, price, description, estimated_time, min_order, unit_default, custom_qty_allowed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      product.name,
      product.type,
      product.price,
      product.description || "",
      product.estimated_time || 1,
      product.min_order || 1,
      product.unit_default || "pcs",
      product.custom_qty_allowed ? 1 : 0,
    ],
  );
  return result.lastInsertRowId;
};

export const getAllProducts = async (): Promise<Product[]> => {
  const database = await getDatabase();
  const result = await database.getAllAsync<Product>(
    "SELECT * FROM products ORDER BY name",
  );
  return result.map((p) => ({
    ...p,
    custom_qty_allowed: Boolean(p.custom_qty_allowed),
  }));
};

export const getProductById = async (id: number): Promise<Product | null> => {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Product>(
    "SELECT * FROM products WHERE id = ?",
    [id],
  );
  if (result) {
    return {
      ...result,
      custom_qty_allowed: Boolean(result.custom_qty_allowed),
    };
  }
  return null;
};

export const updateProduct = async (
  id: number,
  product: Partial<Product>,
): Promise<void> => {
  const database = await getDatabase();
  const fields: string[] = [];
  const values: (string | number)[] = [];

  Object.entries(product).forEach(([key, value]) => {
    if (key !== "id" && value !== undefined) {
      fields.push(`${key} = ?`);
      if (key === "custom_qty_allowed") {
        values.push(value ? 1 : 0);
      } else {
        values.push(value as string | number);
      }
    }
  });

  if (fields.length > 0) {
    values.push(id);
    await database.runAsync(
      `UPDATE products SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );
  }
};

export const deleteProduct = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM products WHERE id = ?", [id]);
};

// ============ CUSTOMERS CRUD ============
export interface Customer {
  id?: number;
  name: string;
  phone?: string;
  address?: string;
}

export const createCustomer = async (customer: Customer): Promise<number> => {
  const database = await getDatabase();
  const result = await database.runAsync(
    "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
    [customer.name, customer.phone || "", customer.address || ""],
  );
  return result.lastInsertRowId;
};

export const getAllCustomers = async (): Promise<Customer[]> => {
  const database = await getDatabase();
  return await database.getAllAsync<Customer>(
    "SELECT * FROM customers ORDER BY name",
  );
};

export const getCustomerById = async (id: number): Promise<Customer | null> => {
  const database = await getDatabase();
  return await database.getFirstAsync<Customer>(
    "SELECT * FROM customers WHERE id = ?",
    [id],
  );
};

export const searchCustomers = async (query: string): Promise<Customer[]> => {
  const database = await getDatabase();
  return await database.getAllAsync<Customer>(
    "SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name LIMIT 10",
    [`%${query}%`, `%${query}%`],
  );
};

export const updateCustomer = async (
  id: number,
  customer: Partial<Customer>,
): Promise<void> => {
  const database = await getDatabase();
  const fields: string[] = [];
  const values: (string | number)[] = [];

  Object.entries(customer).forEach(([key, value]) => {
    if (key !== "id" && value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  });

  if (fields.length > 0) {
    values.push(id);
    await database.runAsync(
      `UPDATE customers SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );
  }
};

export const deleteCustomer = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM customers WHERE id = ?", [id]);
};

// ============ ORDERS CRUD ============
export interface OrderItem {
  id?: number;
  order_id?: number;
  product_id: number;
  product_name?: string;
  qty: number;
  price_per_unit: number;
  subtotal: number;
}

export interface Order {
  id?: number;
  customer_id: number;
  customer_name?: string;
  customer_phone?: string;
  order_date?: string;
  pickup_date: string;
  status_production: "pending" | "on_progress" | "finished" | "delivered";
  payment_status: "unpaid" | "dp_paid" | "remaining" | "paid";
  total_amount: number;
  dp_amount: number;
  remaining_amount: number;
  notes?: string;
  items?: OrderItem[];
}

export const createOrder = async (
  order: Order,
  items: OrderItem[],
): Promise<number> => {
  const database = await getDatabase();

  // Calculate totals
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  const remainingAmount = totalAmount - (order.dp_amount || 0);

  // Create order
  const result = await database.runAsync(
    `INSERT INTO orders (customer_id, pickup_date, status_production, payment_status, total_amount, dp_amount, remaining_amount, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.customer_id,
      order.pickup_date,
      order.status_production || "pending",
      order.payment_status || "unpaid",
      totalAmount,
      order.dp_amount || 0,
      remainingAmount,
      order.notes || "",
    ],
  );

  const orderId = result.lastInsertRowId;

  // Create order items
  for (const item of items) {
    await database.runAsync(
      "INSERT INTO order_items (order_id, product_id, qty, price_per_unit, subtotal) VALUES (?, ?, ?, ?, ?)",
      [orderId, item.product_id, item.qty, item.price_per_unit, item.subtotal],
    );
  }

  return orderId;
};

export const getAllOrders = async (): Promise<Order[]> => {
  const database = await getDatabase();
  const orders = await database.getAllAsync<Order>(`
    SELECT o.*, c.name as customer_name, c.phone as customer_phone
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    ORDER BY o.pickup_date ASC
  `);
  return orders;
};

export const getOrderById = async (id: number): Promise<Order | null> => {
  const database = await getDatabase();
  const order = await database.getFirstAsync<Order>(
    `
    SELECT o.*, c.name as customer_name, c.phone as customer_phone
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    WHERE o.id = ?
  `,
    [id],
  );

  if (order) {
    const items = await database.getAllAsync<OrderItem>(
      `
      SELECT oi.*, p.name as product_name
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `,
      [id],
    );
    order.items = items;
  }

  return order;
};

export const getUrgentOrders = async (): Promise<Order[]> => {
  const database = await getDatabase();
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  return await database.getAllAsync<Order>(
    `
    SELECT o.*, c.name as customer_name, c.phone as customer_phone
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    WHERE DATE(o.pickup_date) <= ? AND o.status_production != 'delivered'
    ORDER BY o.pickup_date ASC
  `,
    [tomorrowStr],
  );
};

export const updateOrderStatus = async (
  id: number,
  statusProduction?: string,
  paymentStatus?: string,
  dpAmount?: number,
): Promise<void> => {
  const database = await getDatabase();

  if (statusProduction) {
    await database.runAsync(
      "UPDATE orders SET status_production = ? WHERE id = ?",
      [statusProduction, id],
    );
  }

  if (paymentStatus !== undefined || dpAmount !== undefined) {
    const order = await getOrderById(id);
    if (order) {
      const newDp = dpAmount !== undefined ? dpAmount : order.dp_amount;
      const newRemaining = order.total_amount - newDp;
      let newPaymentStatus = paymentStatus || order.payment_status;

      // Auto-determine payment status
      if (newRemaining <= 0) {
        newPaymentStatus = "paid";
      } else if (newDp > 0) {
        newPaymentStatus = newRemaining > 0 ? "dp_paid" : "paid";
      }

      await database.runAsync(
        "UPDATE orders SET payment_status = ?, dp_amount = ?, remaining_amount = ? WHERE id = ?",
        [newPaymentStatus, newDp, newRemaining, id],
      );
    }
  }
};

export const deleteOrder = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM order_items WHERE order_id = ?", [id]);
  await database.runAsync("DELETE FROM orders WHERE id = ?", [id]);
};

// ============ EXPENSES CRUD ============
export interface ExpenseItem {
  name: string;
  qty: number;
  price: number;
  subtotal: number;
}

export interface Expense {
  id?: number;
  date?: string;
  total_amount: number;
  items_json: string;
  items?: ExpenseItem[];
  notes?: string;
}

export const createExpense = async (
  items: ExpenseItem[],
  notes?: string,
): Promise<number> => {
  const database = await getDatabase();
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  const itemsJson = JSON.stringify(items);

  const result = await database.runAsync(
    "INSERT INTO expenses (total_amount, items_json, notes) VALUES (?, ?, ?)",
    [totalAmount, itemsJson, notes || ""],
  );

  return result.lastInsertRowId;
};

export const getAllExpenses = async (): Promise<Expense[]> => {
  const database = await getDatabase();
  const expenses = await database.getAllAsync<Expense>(
    "SELECT * FROM expenses ORDER BY date DESC",
  );
  return expenses.map((e) => ({
    ...e,
    items: JSON.parse(e.items_json || "[]"),
  }));
};

export const getExpensesByDateRange = async (
  startDate: string,
  endDate: string,
): Promise<Expense[]> => {
  const database = await getDatabase();
  const expenses = await database.getAllAsync<Expense>(
    "SELECT * FROM expenses WHERE DATE(date) BETWEEN ? AND ? ORDER BY date DESC",
    [startDate, endDate],
  );
  return expenses.map((e) => ({
    ...e,
    items: JSON.parse(e.items_json || "[]"),
  }));
};

export const getMonthlyExpenses = async (
  year: number,
  month: number,
): Promise<number> => {
  const database = await getDatabase();
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = `${year}-${String(month).padStart(2, "0")}-31`;

  const result = await database.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(total_amount), 0) as total FROM expenses WHERE DATE(date) BETWEEN ? AND ?",
    [startDate, endDate],
  );
  return result?.total || 0;
};

export const deleteExpense = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM expenses WHERE id = ?", [id]);
};

// ============ NOTIFICATIONS CRUD ============
export interface Notification {
  id?: number;
  type: string;
  message: string;
  date?: string;
  is_read?: boolean;
  order_id?: number;
}

export const createNotification = async (
  notification: Notification,
): Promise<number> => {
  const database = await getDatabase();
  const result = await database.runAsync(
    "INSERT INTO notifications (type, message, order_id) VALUES (?, ?, ?)",
    [notification.type, notification.message, notification.order_id || null],
  );
  return result.lastInsertRowId;
};

export const getAllNotifications = async (): Promise<Notification[]> => {
  const database = await getDatabase();
  const notifications = await database.getAllAsync<Notification>(
    "SELECT * FROM notifications ORDER BY date DESC LIMIT 50",
  );
  return notifications.map((n) => ({ ...n, is_read: Boolean(n.is_read) }));
};

export const getUnreadNotifications = async (): Promise<Notification[]> => {
  const database = await getDatabase();
  const notifications = await database.getAllAsync<Notification>(
    "SELECT * FROM notifications WHERE is_read = 0 ORDER BY date DESC",
  );
  return notifications.map((n) => ({ ...n, is_read: false }));
};

export const markNotificationAsRead = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync("UPDATE notifications SET is_read = 1 WHERE id = ?", [
    id,
  ]);
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync("UPDATE notifications SET is_read = 1");
};

// ============ DASHBOARD STATS ============
export interface DashboardStats {
  monthlyRevenue: number;
  monthlyExpenses: number;
  estimatedProfit: number;
  totalReceivables: number;
  pendingOrders: number;
  urgentOrders: Order[];
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const database = await getDatabase();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = `${year}-${String(month).padStart(2, "0")}-31`;

  // Monthly revenue (from delivered orders)
  const revenueResult = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(total_amount), 0) as total FROM orders 
     WHERE DATE(order_date) BETWEEN ? AND ? AND status_production = 'delivered'`,
    [startDate, endDate],
  );

  // Monthly expenses
  const expensesResult = await database.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(total_amount), 0) as total FROM expenses WHERE DATE(date) BETWEEN ? AND ?",
    [startDate, endDate],
  );

  // Total receivables (remaining amounts from all unpaid/partially paid orders)
  const receivablesResult = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(remaining_amount), 0) as total FROM orders 
     WHERE payment_status != 'paid'`,
  );

  // Pending orders count
  const pendingResult = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM orders WHERE status_production != 'delivered'`,
  );

  // Urgent orders
  const urgentOrders = await getUrgentOrders();

  const monthlyRevenue = revenueResult?.total || 0;
  const monthlyExpenses = expensesResult?.total || 0;

  return {
    monthlyRevenue,
    monthlyExpenses,
    estimatedProfit: monthlyRevenue - monthlyExpenses,
    totalReceivables: receivablesResult?.total || 0,
    pendingOrders: pendingResult?.count || 0,
    urgentOrders,
  };
};

// ============ SEED DATA FOR TESTING ============
export const seedDemoData = async (): Promise<void> => {
  const database = await getDatabase();

  // Check if data exists
  const productCount = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM products",
  );
  if (productCount && productCount.count > 0) {
    console.log("Demo data already exists, skipping seed");
    return;
  }

  // Add sample products
  const products = [
    {
      name: "Kue Lapis Legit",
      type: "big",
      price: 350000,
      description: "Kue lapis premium",
      estimated_time: 3,
      min_order: 1,
    },
    {
      name: "Kue Brownies",
      type: "big",
      price: 150000,
      description: "Brownies coklat",
      estimated_time: 2,
      min_order: 1,
    },
    {
      name: "Kue Nastar",
      type: "small",
      price: 5000,
      description: "Kue kering nastar",
      estimated_time: 1,
      min_order: 10,
    },
    {
      name: "Kue Putri Salju",
      type: "small",
      price: 4000,
      description: "Kue kering putri salju",
      estimated_time: 1,
      min_order: 10,
    },
    {
      name: "Kue Kastengel",
      type: "small",
      price: 6000,
      description: "Kue kering keju",
      estimated_time: 1,
      min_order: 10,
    },
    {
      name: "Bolu Pandan",
      type: "big",
      price: 85000,
      description: "Bolu pandan lembut",
      estimated_time: 1,
      min_order: 1,
    },
  ];

  for (const p of products) {
    await database.runAsync(
      `INSERT INTO products (name, type, price, description, estimated_time, min_order, unit_default, custom_qty_allowed)
       VALUES (?, ?, ?, ?, ?, ?, 'pcs', ?)`,
      [
        p.name,
        p.type,
        p.price,
        p.description,
        p.estimated_time,
        p.min_order,
        p.type === "small" ? 1 : 0,
      ],
    );
  }

  // Add sample customers
  const customers = [
    { name: "Bu Sari", phone: "08123456789", address: "Jl. Mawar No. 10" },
    { name: "Pak Budi", phone: "08234567890", address: "Jl. Melati No. 25" },
    { name: "Bu Ani", phone: "08345678901", address: "Jl. Anggrek No. 5" },
  ];

  for (const c of customers) {
    await database.runAsync(
      "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
      [c.name, c.phone, c.address],
    );
  }

  console.log("Demo data seeded successfully!");
};
