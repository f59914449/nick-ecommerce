import { Service, Product, Booking, Order } from '../types';
import { db } from './firebaseConfig';
import { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  where, 
  runTransaction,
  writeBatch
} from 'firebase/firestore';

// Seed Data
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
    variants: [
      { name: 'Volume', options: ['250ml', '500ml', '1000ml'] }
    ]
  },
  { 
    name: 'ក្រែមបន្ទន់សក់ (Volume Conditioner)', 
    description: 'ជួយឱ្យសក់មានទម្ងន់', 
    price: 25, 
    stockQty: 15, 
    category: 'Hair Care', 
    image: 'https://picsum.photos/300/300?random=2',
    variants: [
      { name: 'Volume', options: ['250ml', '500ml'] },
      { name: 'Scent', options: ['Lavender', 'Rose'] }
    ]
  },
  { 
    name: 'ប្រេងអាកង់ (Argan Oil Serum)', 
    description: 'ព្យាបាលសក់ខូច', 
    price: 35, 
    stockQty: 8, 
    category: 'Treatments', 
    image: 'https://picsum.photos/300/300?random=3' 
    // No variants
  },
  { 
    name: 'ជែល vuốt សក់ (Matte Clay)', 
    description: 'សម្រាប់តុបតែងម៉ូតសក់បុរស', 
    price: 18, 
    stockQty: 30, 
    category: 'Styling', 
    image: 'https://picsum.photos/300/300?random=4',
    variants: [
      { name: 'Hold Strength', options: ['Medium', 'Strong', 'Extra Strong'] }
    ]
  },
];

// ---------------------------------------------------------------------------
// API IMPLEMENTATION - FIRESTORE ONLY
// ---------------------------------------------------------------------------
export const MockApi = {
  // ---------------- SEEDING ----------------
  seedDatabase: async (): Promise<void> => {
    if (!db) throw new Error("Firebase is not initialized. Check your configuration.");

    try {
      console.log("Starting database seed...");
      const batch = writeBatch(db);

      // 1. Prepare Services
      const serviceRefs = seedServices.map(s => {
        const ref = doc(collection(db, 'services'));
        batch.set(ref, s);
        return { ref, data: s };
      });

      // 2. Prepare Products
      const productRefs = seedProducts.map(p => {
        const ref = doc(collection(db, 'products'));
        batch.set(ref, p);
        return { ref, data: p };
      });

      // 3. Prepare Dummy Bookings
      const statuses: Booking['status'][] = ['confirmed', 'pending', 'completed', 'cancelled'];
      const customerNames = ['Chan Dara', 'Sok Pisey', 'Ly Ratana', 'Vann Da', 'Meas Soksophea'];
      
      for (let i = 0; i < 10; i++) {
        const randomService = serviceRefs[Math.floor(Math.random() * serviceRefs.length)];
        const ref = doc(collection(db, 'bookings'));
        
        const date = new Date();
        date.setDate(date.getDate() + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 7));
        const dateStr = date.toISOString().split('T')[0];

        batch.set(ref, {
          serviceId: randomService.ref.id,
          serviceName: randomService.data.name,
          customerName: customerNames[Math.floor(Math.random() * customerNames.length)],
          customerEmail: `customer${i}@example.com`,
          customerPhone: `012 ${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 900) + 100}`,
          date: dateStr,
          time: `${9 + Math.floor(Math.random() * 8)}:00`,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          notes: Math.random() > 0.7 ? 'Allergic to latex' : ''
        });
      }

      // 4. Prepare Dummy Orders
      const orderStatuses: Order['status'][] = ['new', 'paid', 'shipped', 'completed'];
      
      for (let i = 0; i < 5; i++) {
        const ref = doc(collection(db, 'orders'));
        const randomProduct1 = productRefs[Math.floor(Math.random() * productRefs.length)];
        const randomProduct2 = productRefs[Math.floor(Math.random() * productRefs.length)];
        
        const getVariantSelection = (prod: any) => {
           if (!prod.variants) return undefined;
           const selection: Record<string, string> = {};
           prod.variants.forEach((v: any) => {
             selection[v.name] = v.options[0];
           });
           return selection;
        };

        const items = [
          { 
            ...randomProduct1.data, 
            id: randomProduct1.ref.id, 
            quantity: 1,
            selectedVariants: getVariantSelection(randomProduct1.data)
          },
          { 
            ...randomProduct2.data, 
            id: randomProduct2.ref.id, 
            quantity: 2,
            selectedVariants: getVariantSelection(randomProduct2.data)
          }
        ];
        
        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        batch.set(ref, {
          customerName: customerNames[Math.floor(Math.random() * customerNames.length)],
          customerEmail: `order${i}@example.com`,
          customerAddress: '#123, St 2004, Phnom Penh',
          items: items,
          total: total,
          status: orderStatuses[Math.floor(Math.random() * orderStatuses.length)],
          createdAt: new Date().toISOString()
        });
      }

      await batch.commit();
      console.log("✅ Database Seeded Successfully");
    } catch (e) {
      console.error("Error seeding database:", e);
      throw e;
    }
  },

  // ---------------- SERVICES ----------------
  getServices: async (): Promise<Service[]> => {
    if (!db) throw new Error("Database not initialized");
    try {
      const colRef = collection(db, 'services');
      const snapshot = await getDocs(colRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
    } catch (e) {
      console.error("Error fetching services:", e);
      return [];
    }
  },
  
  getPopularServices: async (): Promise<Service[]> => {
    if (!db) throw new Error("Database not initialized");
    
    try {
      const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
      const counts: Record<string, number> = {};
      
      bookingsSnapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.serviceId) {
          counts[data.serviceId] = (counts[data.serviceId] || 0) + 1;
        }
      });

      const servicesSnapshot = await getDocs(collection(db, 'services'));
      const services = servicesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));

      return services
        .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
        .slice(0, 3);
    } catch (e) {
      console.error("Error fetching popular services:", e);
      return [];
    }
  },
  
  addService: async (service: Omit<Service, 'id'>): Promise<Service> => {
    if (!db) throw new Error("Database not initialized");
    const docRef = await addDoc(collection(db, 'services'), service);
    return { id: docRef.id, ...service };
  },
  
  deleteService: async (id: string): Promise<void> => {
    if (!db) throw new Error("Database not initialized");
    await deleteDoc(doc(db, 'services', id));
  },

  // ---------------- PRODUCTS ----------------
  getProducts: async (): Promise<Product[]> => {
    if (!db) throw new Error("Database not initialized");
    try {
      const colRef = collection(db, 'products');
      const snapshot = await getDocs(colRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    } catch (e) {
      console.error("Error fetching products:", e);
      return [];
    }
  },
  
  addProduct: async (product: Omit<Product, 'id'>): Promise<Product> => {
    if (!db) throw new Error("Database not initialized");
    try {
      const docRef = await addDoc(collection(db, 'products'), product);
      return { id: docRef.id, ...product };
    } catch (error) {
      console.error("Firestore Add Product Error:", error);
      throw error;
    }
  },

  deleteProduct: async (id: string): Promise<void> => {
    if (!db) throw new Error("Database not initialized");
    await deleteDoc(doc(db, 'products', id));
  },
  
  updateProductStock: async (id: string, newQty: number): Promise<void> => {
    if (!db) throw new Error("Database not initialized");
    await updateDoc(doc(db, 'products', id), { stockQty: newQty });
  },

  // ---------------- BOOKINGS ----------------
  getBookings: async (): Promise<Booking[]> => {
    if (!db) throw new Error("Database not initialized");
    try {
      const snapshot = await getDocs(collection(db, 'bookings'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
    } catch (e) {
      console.error("Error fetching bookings:", e);
      return [];
    }
  },
  
  getAvailableSlots: async (date: string, durationMinutes: number): Promise<string[]> => {
    if (!db) throw new Error("Database not initialized");

    const allSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    
    try {
      const q = query(collection(db, 'bookings'), where('date', '==', date));
      const snapshot = await getDocs(q);
      const bookings = snapshot.docs
        .map(doc => doc.data() as Booking)
        .filter(b => b.status !== 'cancelled');
      
      const bookedSlots = bookings.map(b => b.time);
      return allSlots.filter(s => !bookedSlots.includes(s));
    } catch (e) {
      console.error("Error calculating slots:", e);
      return allSlots;
    }
  },
  
  createBooking: async (booking: Omit<Booking, 'id' | 'status'>): Promise<Booking> => {
    if (!db) throw new Error("Database not initialized");

    const q = query(collection(db, 'bookings'), 
      where('date', '==', booking.date), 
      where('time', '==', booking.time)
    );
    
    const snapshot = await getDocs(q);
    const hasConflict = snapshot.docs.some(doc => {
      const data = doc.data() as Booking;
      return data.status === 'confirmed' || data.status === 'pending';
    });

    if (hasConflict) throw new Error("This slot is already taken.");

    const newBooking = { ...booking, status: 'pending' as const };
    const docRef = await addDoc(collection(db, 'bookings'), newBooking);
    return { id: docRef.id, ...newBooking };
  },
  
  updateBookingStatus: async (id: string, status: Booking['status']): Promise<void> => {
    if (!db) throw new Error("Database not initialized");
    await updateDoc(doc(db, 'bookings', id), { status });
  },

  // ---------------- ORDERS ----------------
  getOrders: async (): Promise<Order[]> => {
    if (!db) throw new Error("Database not initialized");
    try {
      const snapshot = await getDocs(collection(db, 'orders'));
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Order))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (e) {
      console.error("Error fetching orders:", e);
      return [];
    }
  },
  
  createOrder: async (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<Order> => {
    if (!db) throw new Error("Database not initialized");

    return await runTransaction(db, async (transaction) => {
      const productReads = [];
      for (const item of orderData.items) {
        productReads.push({
          ref: doc(db, 'products', item.id),
          qtyNeeded: item.quantity,
          name: item.name
        });
      }

      const productDocs = await Promise.all(productReads.map(p => transaction.get(p.ref)));

      // Check stock
      productDocs.forEach((docSnap, idx) => {
        if (!docSnap.exists()) throw new Error(`Product ${productReads[idx].name} not found`);
        const data = docSnap.data() as Product;
        const currentStock = data.stockQty;
        if (currentStock < productReads[idx].qtyNeeded) {
          throw new Error(`Insufficient stock for ${productReads[idx].name}`);
        }
      });

      // Update stock
      productDocs.forEach((docSnap, idx) => {
        const data = docSnap.data() as Product;
        const currentStock = data.stockQty;
        transaction.update(productReads[idx].ref, { 
          stockQty: currentStock - productReads[idx].qtyNeeded 
        });
      });

      // Create order
      const newOrderRef = doc(collection(db, 'orders'));
      const newOrderData = {
        ...orderData,
        id: newOrderRef.id,
        status: 'new',
        createdAt: new Date().toISOString()
      };
      transaction.set(newOrderRef, newOrderData);

      return newOrderData as Order;
    });
  },
  
  updateOrderStatus: async (id: string, status: Order['status']): Promise<void> => {
    if (!db) throw new Error("Database not initialized");
    await updateDoc(doc(db, 'orders', id), { status });
  }
};