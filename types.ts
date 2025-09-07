// Fix: Add a global declaration for the Feather Icons library.
// This informs TypeScript that `window.feather` exists, resolving errors
// where `feather.replace()` is called throughout the application.
declare global {
  interface Window {
    feather: {
      replace: (options?: object) => void;
    };
  }
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'Admin' | 'Manager';
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  gst_no: string;
  address: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  low_stock_alert: number;
}

export interface InvoiceItem {
  id: number;
  product_id: number;
  product_name?: string; // For display purposes
  qty: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: number;
  customer_id: number;
  customer?: Customer; // For display purposes
  invoice_no: string;
  date: string;
  status: 'Paid' | 'Pending';
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  created_at: string;
  items: InvoiceItem[];
}
