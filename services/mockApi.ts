import { Service, Product, Booking, Order } from '../types';
import { db } from './firebaseConfig';
import { 
  collection, 
  getDocs, 
  getDoc,
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  where, 
  runTransaction,
  writeBatch,
  DocumentData,
  Timestamp
} from 'firebase/firestore';

// Helper to convert Firestore doc to typed object
const mapDoc = <T>(doc: any): T => ({ id: doc.id, ...doc.data() });

// Seed Data Configuration
const seedServices: Omit<Service, 'id'>[] = [
  { name: 'កាត់សក់នារី (Standard Haircut)', description: 'កក់សក់ កាត់ និងផ្លុំម៉ូត', durationMinutes: 60, price: 50 },
  { name: 'លាបពណ៌សក់ (Full Color)', description: 'លាបពណ៌សក់ពេញក្បាល និងហាយឡាយ', durationMinutes: 120, price: 150 },
  { name: 'ធ្វើក្រចក (Manicure Deluxe)', description: 'លាបជែល និងម៉ាស្សាដៃ', durationMinutes: 45, price: 40 },
  { name: 'ម៉ាស្សាមុខ (Facial Rejuvenation)', description: 'សម្អាតផ្ទៃមុខ និងបិទម៉ាស់ផ្ដល់សំណើម', durationMinutes: 60, price: 80 },
];

const seedProducts: Omit<Product, 'id'>[] = [
  { 
    name: 'សាប៊ូកក់សក់សូត្រ (Silk Shine Shampoo)', 
    description: 'សម្រាប់សក់ទន់រលោងដូចសូត្រ', 
    price: 25, 
    stockQty: 20, 
    category: 'Hair Care', 
    image: 'https://picsum.photos/300/300?random=1',
    variants: [{ name: 'Volume', options: ['250ml', '500ml', '1000ml'] }]
  },
  { 
    name: 'ក្រែមបន្ទន់សក់ (Volume Conditioner)', 
    description: 'ជួយឱ្យសក់មានទម្ងន់', 
    price: 25, 
    stockQty: 15, 
    category: 'Hair Care', 
    image: 'https://picsum.photos/300/300?random=2',
    variants: [{ name: 'Volume', options: ['250ml', '500ml'] }, { name: 'Scent', options: ['Lavender', 'Rose'] }]
  },
  { 
    name: 'ប្រេងអាកង់ (Argan Oil Serum)', 
    description: 'ព្យាបាលសក់ខូច', 
    price: 35, 
    stockQty: 8, 
    category: 'Treatments', 
    image: 'https://picsum.photos/300/300?random=3' 
  },
  { 
    name: 'ជែល vuốt សក់ (Matte Clay)', 
    description: 'សម្រាប់តុបតែងម៉ូតសក់បុរស', 
    price: 18, 
    stockQty: 30, 
    category: 'Styling', 
    image: 'https://picsum.photos/300/300?random=4',
    variants: [{ name: 'Hold Strength', options: ['Medium', 'Strong', 'Extra Strong'] }]
  },
];

export const MockApi = {
  // ---------------- SEEDING ----------------
  seedDatabase: async (): Promise<void> => {
    if (!db) throw new Error("Firebase is not initialized.");
    
    console.log("Starting database seed...");
    const batch = writeBatch(db);

    // Add Services
    seedServices.forEach(s => {
      const ref = doc(collection(db, 'services'));
      batch.set(ref, s);
    });

    // Add Products
    seedProducts.forEach(p => {
      const ref = doc(collection(db, 'products'));
      batch.set(ref, p);
    });

    await batch.commit();
    console.log("✅ Database Seeded Successfully (Services & Products)");
  },

  // ---------------- SERVICES ----------------
  getServices: async (): Promise<Service[]> => {
    const snapshot = await getDocs(collection(db, 'services'));
    return snapshot.docs.map(d => mapDoc<Service>(d));
  },

  addService: async (service: Omit<Service, 'id'>): Promise<Service> => {
    const docRef = await addDoc(collection(db, 'services'), service);
    return { id: docRef.id, ...service };
  },

  updateService: async (id: string, data: Partial<Service>): Promise<void> => {
    await updateDoc(doc(db, 'services', id), data);
  },

  deleteService: async (id: string): Promise<void> => {
    await deleteDoc(doc(db, 'services', id));
  },

  getPopularServices: async (): Promise<Service[]> => {
    // 1. Get all non-cancelled bookings to count popularity
    const bookingsSnap = await getDocs(query(collection(db, 'bookings'), where('status', '!=', 'cancelled')));
    const counts: Record<string, number> = {};
    
    bookingsSnap.docs.forEach(d => {
      const data = d.data();
      if (data.serviceId) {
        counts[data.serviceId] = (counts[data.serviceId] || 0) + 1;
      }
    });

    // 2. Get all services
    const services = await MockApi.getServices();

    // 3. Sort by popularity count and return top 3
    return services
      .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
      .slice(0, 3);
  },

  // ---------------- PRODUCTS ----------------
  getProducts: async (): Promise<Product[]> => {
    const snapshot = await getDocs(collection(db, 'products'));
    return snapshot.docs.map(d => mapDoc<Product>(d));
  },

  addProduct: async (product: Omit<Product, 'id'>): Promise<Product> => {
    const docRef = await addDoc(collection(db, 'products'), product);
    return { id: docRef.id, ...product };
  },

  updateProduct: async (id: string, data: Partial<Product>): Promise<void> => {
    await updateDoc(doc(db, 'products', id), data);
  },

  deleteProduct: async (id: string): Promise<void> => {
    await deleteDoc(doc(db, 'products', id));
  },

  // ---------------- BOOKINGS ----------------
  getBookings: async (): Promise<Booking[]> => {
    const snapshot = await getDocs(collection(db, 'bookings'));
    return snapshot.docs.map(d => mapDoc<Booking>(d));
  },

  createBooking: async (booking: Omit<Booking, 'id' | 'status'>): Promise<Booking> => {
    // Prevent Double Booking
    const q = query(
      collection(db, 'bookings'), 
      where('date', '==', booking.date), 
      where('time', '==', booking.time)
    );
    
    const snapshot = await getDocs(q);
    const hasConflict = snapshot.docs.some(doc => {
      const data = doc.data() as Booking;
      return data.status === 'confirmed' || data.status === 'pending';
    });

    if (hasConflict) {
      throw new Error("This slot is already taken.");
    }

    const newBooking = { ...booking, status: 'pending' as const };
    const docRef = await addDoc(collection(db, 'bookings'), newBooking);
    return { id: docRef.id, ...newBooking };
  },

  updateBooking: async (id: string, data: Partial<Booking>): Promise<void> => {
    await updateDoc(doc(db, 'bookings', id), data);
  },

  getAvailableSlots: async (date: string, durationMinutes: number): Promise<string[]> => {
    const allSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    
    const q = query(collection(db, 'bookings'), where('date', '==', date));
    const snapshot = await getDocs(q);
    
    const takenSlots = snapshot.docs
      .map(doc => doc.data() as Booking)
      .filter(b => b.status !== 'cancelled')
      .map(b => b.time);

    return allSlots.filter(s => !takenSlots.includes(s));
  },

  // ---------------- ORDERS ----------------
  getOrders: async (): Promise<Order[]> => {
    const snapshot = await getDocs(collection(db, 'orders'));
    return snapshot.docs
      .map(d => mapDoc<Order>(d))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createOrder: async (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<Order> => {
    return await runTransaction(db, async (transaction) => {
      // 1. Read all product docs to check stock
      const productReads = orderData.items.map(item => ({
        ref: doc(db, 'products', item.id),
        qtyNeeded: item.quantity,
        name: item.name
      }));

      const productDocs = await Promise.all(productReads.map(p => transaction.get(p.ref)));

      // 2. Validate Stock
      productDocs.forEach((docSnap, idx) => {
        if (!docSnap.exists()) {
          throw new Error(`Product ${productReads[idx].name} no longer exists.`);
        }
        const currentStock = docSnap.data().stockQty;
        if (currentStock < productReads[idx].qtyNeeded) {
          throw new Error(`Insufficient stock for ${productReads[idx].name}. Available: ${currentStock}`);
        }
      });

      // 3. Decrement Stock
      productDocs.forEach((docSnap, idx) => {
        const currentStock = docSnap.data().stockQty;
        transaction.update(productReads[idx].ref, {
          stockQty: currentStock - productReads[idx].qtyNeeded
        });
      });

      // 4. Create Order
      const newOrderRef = doc(collection(db, 'orders'));
      const newOrderData: Order = {
        ...orderData,
        id: newOrderRef.id,
        status: 'new',
        createdAt: new Date().toISOString()
      };
      
      transaction.set(newOrderRef, newOrderData);
      return newOrderData;
    });
  },

  updateOrder: async (id: string, data: Partial<Order>): Promise<void> => {
    await updateDoc(doc(db, 'orders', id), data);
  }
};