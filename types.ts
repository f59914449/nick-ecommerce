export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
}

export interface ProductVariant {
  name: string; // e.g. "Size", "Color"
  options: string[]; // e.g. ["100ml", "250ml", "500ml"]
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stockQty: number;
  category: string;
  variants?: ProductVariant[]; // Optional variants
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string; // Denormalized for display convenience
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string; // ISO Date string YYYY-MM-DD
  time: string; // HH:mm
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
}

export interface CartItem extends Product {
  quantity: number;
  selectedVariants?: Record<string, string>; // e.g. { "Size": "100ml" }
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  items: CartItem[];
  total: number;
  status: 'new' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface User {
  id: string;
  role: 'admin' | 'customer';
  name: string;
}