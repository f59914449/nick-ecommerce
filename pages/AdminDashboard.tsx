import React, { useState, useEffect } from 'react';
import { MockApi } from '../services/mockApi';
import { Service, Booking, Product, Order } from '../types';
import { LayoutList, Calendar, Package, ShoppingBag, Plus, Trash2, ShieldCheck, LogOut, Search, Database, X, Save } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'bookings' | 'services' | 'products' | 'orders'>('bookings');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);

  // Data State
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [refresh, setRefresh] = useState(0);

  // Add Product Modal State
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  // NOTE: Price and Stock are strings here to allow empty input without NaN issues during typing
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '', 
    stockQty: '', 
    category: 'Hair Care',
    image: 'https://picsum.photos/300/300',
    variants: [] as { name: string, options: string }[] 
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    const loadData = async () => {
      try {
        const [b, s, p, o] = await Promise.all([
          MockApi.getBookings(),
          MockApi.getServices(),
          MockApi.getProducts(),
          MockApi.getOrders()
        ]);
        setBookings(b);
        setServices(s);
        setProducts(p);
        setOrders(o);
      } catch (e) {
        console.error("Failed to load data", e);
      }
    };
    loadData();
  }, [isAuthenticated, refresh]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin') {
      setIsAuthenticated(true);
    } else {
      alert('Invalid password. Try "admin"');
    }
  };

  const handleDeleteService = async (id: string) => {
    if (confirm('Delete this service?')) {
      await MockApi.deleteService(id);
      setRefresh(r => r + 1);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await MockApi.deleteProduct(id);
        setRefresh(r => r + 1);
      } catch (e: any) {
        alert("Failed to delete product: " + e.message);
      }
    }
  };

  const handleSeedData = async () => {
    if (confirm("This will insert dummy data into your Firebase database, including products with variants. Continue?")) {
      setIsSeeding(true);
      try {
        await MockApi.seedDatabase();
        setRefresh(prev => prev + 1); 
        alert("Data seeded successfully!");
      } catch (e: any) {
        alert(`Failed to seed data: ${e.message}`);
        console.error(e);
      } finally {
        setIsSeeding(false);
      }
    }
  };

  // --- Product Form Handlers ---

  const handleAddVariant = () => {
    setNewProduct({
      ...newProduct,
      variants: [...newProduct.variants, { name: '', options: '' }]
    });
  };

  const handleVariantChange = (index: number, field: 'name' | 'options', value: string) => {
    const updatedVariants = [...newProduct.variants];
    updatedVariants[index][field] = value;
    setNewProduct({ ...newProduct, variants: updatedVariants });
  };

  const handleRemoveVariant = (index: number) => {
    setNewProduct({
      ...newProduct,
      variants: newProduct.variants.filter((_, i) => i !== index)
    });
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validate and Transform data
      // Explicitly convert strings to numbers, defaulting to 0 to prevent NaN which crashes Firestore
      const finalPrice = parseFloat(newProduct.price) || 0;
      const finalStock = parseInt(newProduct.stockQty) || 0;

      const productToSave = {
        name: newProduct.name,
        description: newProduct.description,
        price: finalPrice,
        stockQty: finalStock,
        category: newProduct.category,
        image: newProduct.image,
        variants: newProduct.variants
          .filter(v => v.name.trim() !== '') // Remove empty variants
          .map(v => ({
            name: v.name,
            options: v.options.split(',').map(o => o.trim()).filter(o => o !== '')
          }))
      };

      await MockApi.addProduct(productToSave);
      
      // Reset form
      setNewProduct({
        name: '',
        description: '',
        price: '',
        stockQty: '',
        category: 'Hair Care',
        image: 'https://picsum.photos/300/300',
        variants: []
      });
      setIsAddProductModalOpen(false);
      setRefresh(prev => prev + 1);
      alert("Product added successfully!");
    } catch (e: any) {
      console.error("Add Product Error:", e);
      alert(`Failed to add product: ${e.message}`);
    }
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-5rem)] bg-stone-100 relative overflow-hidden">
         {/* Decorative Background Elements */}
         <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
         <div className="absolute bottom-0 right-0 w-96 h-96 bg-stone-900/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>

        <form onSubmit={handleLogin} className="relative z-10 bg-white p-10 rounded-t-[2rem] rounded-b-xl shadow-2xl border-b-8 border-stone-800 w-full max-w-sm">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-stone-900 rounded-xl flex items-center justify-center border-2 border-amber-500 rotate-45 shadow-lg">
               <ShieldCheck className="w-8 h-8 text-amber-500 -rotate-45" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-1 text-center text-stone-900 uppercase tracking-widest">Admin Portal</h2>
          <p className="text-center text-stone-500 mb-8 text-sm font-medium">Khmer Salon Management</p>
          
          <div className="space-y-4">
             <div className="relative group">
                <input
                    type="password"
                    placeholder="Enter Access Code"
                    className="w-full p-4 border-2 border-stone-200 rounded-xl bg-stone-50 text-stone-800 font-bold focus:border-amber-500 focus:ring-0 outline-none transition-all placeholder:font-normal text-center tracking-widest"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />
             </div>
             <button className="w-full bg-stone-900 text-amber-500 py-4 rounded-xl font-bold hover:bg-stone-800 transition-transform active:scale-95 shadow-lg border border-stone-700 tracking-wider">
                ACCESS DASHBOARD
             </button>
             <div className="text-center mt-4 text-xs text-stone-400">
               Pin Code: <span className="font-mono bg-stone-200 px-1 rounded">admin</span>
             </div>
          </div>
        </form>
      </div>
    );
  }

  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center px-4 py-4 rounded-lg font-bold transition-all w-full mb-2 group relative overflow-hidden ${
        activeTab === id 
          ? 'bg-stone-800 text-amber-500 shadow-lg border-l-4 border-amber-500' 
          : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'
      }`}
    >
      <Icon className={`w-5 h-5 mr-3 relative z-10 ${activeTab === id ? 'text-amber-500' : 'text-stone-500 group-hover:text-stone-300'}`} />
      <span className="relative z-10">{label}</span>
      {activeTab === id && <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent pointer-events-none"></div>}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        
        {/* SIDEBAR - Dark Stone Pillar Theme */}
        <aside className="w-full md:w-72 bg-stone-900 rounded-3xl p-6 shadow-2xl h-fit border border-stone-700 relative overflow-hidden sticky top-24 shrink-0">
           {/* Texture overlay */}
           <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
           
           <div className="relative z-10">
              <div className="mb-8 px-2 flex items-center justify-between">
                <div>
                   <h3 className="text-amber-600 font-bold text-[10px] tracking-[0.3em] uppercase mb-1">Control Panel</h3>
                   <h2 className="text-white font-bold text-xl tracking-tight">Dashboard</h2>
                </div>
                <div className="w-1 h-8 bg-gradient-to-b from-amber-500 to-amber-700 rounded-full"></div>
              </div>
              
              <div className="space-y-1">
                <TabButton id="bookings" label="ការកក់ (Bookings)" icon={Calendar} />
                <TabButton id="orders" label="ការកុម្ម៉ង់ (Orders)" icon={ShoppingBag} />
                <TabButton id="services" label="សេវាកម្ម (Services)" icon={LayoutList} />
                <TabButton id="products" label="ផលិតផល (Inventory)" icon={Package} />
              </div>

              <div className="mt-12 pt-6 border-t border-stone-800">
                 <button 
                  onClick={handleSeedData} 
                  disabled={isSeeding}
                  className={`flex items-center px-4 text-sm font-bold transition-colors w-full mb-4 ${isSeeding ? 'text-stone-600 cursor-wait' : 'text-stone-500 hover:text-amber-500'}`}
                 >
                    <Database className={`w-4 h-4 mr-3 ${isSeeding ? 'animate-spin' : ''}`} /> 
                    {isSeeding ? 'Seeding...' : 'Seed Data'}
                 </button>
                 <button onClick={() => setIsAuthenticated(false)} className="flex items-center text-stone-500 hover:text-red-400 px-4 text-sm font-bold transition-colors w-full">
                    <LogOut className="w-4 h-4 mr-3" /> Log Out
                 </button>
              </div>
           </div>
        </aside>

        {/* MAIN CONTENT - Parchment/Paper Theme */}
        <main className="flex-1 bg-[#fdfbf7] rounded-3xl shadow-xl border border-stone-200 min-h-[600px] p-8 relative overflow-hidden w-full">
           {/* Decorative corner accent */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100/40 to-transparent rounded-bl-[4rem] pointer-events-none"></div>
          
          {activeTab === 'bookings' && (
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-stone-900 border-l-4 border-amber-600 pl-4">ការកក់ថ្មីៗ</h2>
                <div className="bg-white p-2 rounded-full border border-stone-200 shadow-sm text-stone-400">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-stone-200 shadow-sm bg-white overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[600px]">
                  <thead className="bg-stone-800 text-amber-500 font-bold uppercase tracking-wider text-xs">
                    <tr>
                      <th className="p-4">Date/Time</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Service</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-stone-400">No bookings found</td></tr>
                    ) : bookings.map(booking => (
                      <tr key={booking.id} className="hover:bg-amber-50/50 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-stone-800">{booking.date}</div>
                          <div className="text-stone-500 text-xs font-mono">{booking.time}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-stone-800">{booking.customerName}</div>
                          <div className="text-stone-500 text-xs">{booking.customerPhone}</div>
                        </td>
                        <td className="p-4 font-medium text-stone-700">{booking.serviceName}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-md text-xs font-bold border ${
                            booking.status === 'confirmed' ? 'bg-green-50 text-green-700 border-green-200' : 
                            booking.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-stone-50 text-stone-500 border-stone-200'
                          }`}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {booking.status !== 'cancelled' && (
                             <button 
                               onClick={async () => {
                                 await MockApi.updateBookingStatus(booking.id, 'cancelled');
                                 setRefresh(r => r + 1);
                               }}
                               className="text-red-600 hover:text-white hover:bg-red-600 border border-red-200 px-3 py-1 rounded-lg text-xs font-bold transition-all"
                             >
                               Cancel
                             </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'services' && (
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-8">
                 <h2 className="text-2xl font-bold text-stone-900 border-l-4 border-amber-600 pl-4">សេវាកម្មក្នុងហាង</h2>
                 <button className="flex items-center text-sm font-bold bg-stone-900 text-amber-500 border border-stone-900 px-5 py-3 rounded-xl hover:bg-stone-800 hover:shadow-lg transition-all transform hover:-translate-y-1">
                   <Plus className="w-4 h-4 mr-2" /> Add Service
                 </button>
              </div>
              <div className="grid gap-4">
                {services.map(service => (
                  <div key={service.id} className="flex justify-between items-center p-5 border border-stone-200 rounded-xl hover:border-amber-400 hover:shadow-md transition-all bg-white group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-stone-100 rounded-lg flex items-center justify-center text-stone-400 group-hover:bg-amber-100 group-hover:text-amber-600 transition-colors">
                        <LayoutList className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-stone-900 text-lg group-hover:text-amber-800 transition-colors">{service.name}</h3>
                        <p className="text-sm text-stone-500 font-medium">{service.durationMinutes} mins</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="font-black text-stone-900 text-xl">${service.price}</span>
                      <button 
                        onClick={() => handleDeleteService(service.id)}
                        className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
             <div className="relative z-10">
               <div className="flex justify-between items-center mb-8">
                 <h2 className="text-2xl font-bold text-stone-900 border-l-4 border-amber-600 pl-4">ស្តុកទំនិញ</h2>
                 <div className="flex gap-3">
                   <button className="p-3 text-stone-500 hover:text-stone-900 bg-white border border-stone-200 rounded-xl hover:border-amber-400 transition-colors">
                      <Search className="w-5 h-5" />
                   </button>
                   <button 
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="flex items-center text-sm font-bold bg-stone-900 text-amber-500 border border-stone-900 px-5 py-3 rounded-xl hover:bg-stone-800 hover:shadow-lg transition-all transform hover:-translate-y-1"
                   >
                     <Plus className="w-4 h-4 mr-2" /> Add Product
                   </button>
                 </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-stone-200 shadow-sm bg-white overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[600px]">
                  <thead className="bg-stone-800 text-amber-500 font-bold uppercase tracking-wider text-xs">
                    <tr>
                      <th className="p-4">Product</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {products.map(product => (
                      <tr key={product.id} className="group hover:bg-amber-50/50 transition-colors">
                        <td className="p-4 flex items-center gap-4">
                          <img src={product.image} className="w-10 h-10 rounded-lg bg-stone-100 object-cover shadow-sm border border-stone-100" />
                          <span className="font-bold text-stone-800 group-hover:text-amber-800 transition-colors">{product.name}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 bg-stone-100 px-2 py-1 rounded-md">{product.category}</span>
                          {product.variants && product.variants.length > 0 && (
                            <div className="mt-1 flex gap-1">
                               {product.variants.map(v => (
                                 <span key={v.name} className="text-[9px] bg-amber-50 text-amber-700 border border-amber-100 px-1 rounded">
                                   {v.name}
                                 </span>
                               ))}
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-bold text-stone-900">${product.price}</td>
                        <td className="p-4">
                          <div className="flex items-center">
                            <input 
                              type="number" 
                              className={`w-16 p-1 border-2 rounded-lg text-center font-bold outline-none focus:border-amber-500 ${
                                product.stockQty < 5 ? 'border-red-200 text-red-600 bg-red-50' : 'border-stone-200 text-stone-800'
                              }`}
                              value={product.stockQty}
                              onChange={async (e) => {
                                await MockApi.updateProductStock(product.id, parseInt(e.target.value));
                                setRefresh(r => r + 1);
                              }}
                            />
                            {product.stockQty < 5 && <span className="text-[10px] text-red-500 font-bold ml-2">LOW</span>}
                          </div>
                        </td>
                         <td className="p-4 text-right">
                          <button 
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
             </div>
          )}

          {activeTab === 'orders' && (
            <div className="relative z-10">
               <h2 className="text-2xl font-bold mb-8 text-stone-900 border-l-4 border-amber-600 pl-4">ការកុម្ម៉ង់ពីអតិថិជន</h2>
               <div className="grid gap-6">
                 {orders.length === 0 ? (
                   <div className="p-10 text-center text-stone-400 bg-white rounded-2xl border border-stone-200 border-dashed">No orders yet</div>
                 ) : orders.map(order => (
                   <div key={order.id} className="bg-white border border-stone-200 rounded-2xl p-6 hover:shadow-lg hover:border-amber-300 transition-all group">
                     <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                       <div>
                         <div className="flex items-center gap-3">
                            <span className="font-black text-xl text-stone-800">#{order.id.slice(0,6).toUpperCase()}</span>
                            <span className="text-xs font-bold bg-stone-100 text-stone-500 px-2 py-1 rounded-md">{new Date(order.createdAt).toLocaleDateString()}</span>
                         </div>
                         <div className="text-sm text-stone-500 mt-1 font-medium">{order.customerName}</div>
                       </div>
                       
                       <div className="relative">
                         <select 
                          value={order.status}
                          onChange={async (e) => {
                            await MockApi.updateOrderStatus(order.id, e.target.value as any);
                            setRefresh(r => r + 1);
                          }}
                          className={`appearance-none pl-4 pr-10 py-2 rounded-lg font-bold text-sm border-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                            order.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                            order.status === 'new' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-stone-50 text-stone-700 border-stone-200'
                          }`}
                         >
                           <option value="new">New Order</option>
                           <option value="paid">Paid</option>
                           <option value="shipped">Shipped</option>
                           <option value="completed">Completed</option>
                           <option value="cancelled">Cancelled</option>
                         </select>
                         <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-stone-500">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                          </div>
                       </div>
                     </div>
                     
                     <div className="bg-stone-50 rounded-xl p-4 border border-stone-100">
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Items</span>
                           <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Price</span>
                        </div>
                       {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-2 border-b border-stone-200/50 last:border-0">
                             <div className="flex items-center gap-3">
                               <div className="w-1 h-1 bg-amber-400 rounded-full"></div>
                               <div className="flex flex-col">
                                 <span className="text-stone-700 text-sm font-medium">{item.name} <span className="text-stone-400">x{item.quantity}</span></span>
                                 {/* Display selected variants in Order items if present */}
                                 {item.selectedVariants && (
                                   <div className="flex gap-1 mt-1">
                                     {Object.entries(item.selectedVariants).map(([key, val]) => (
                                       <span key={key} className="text-[9px] bg-stone-200 text-stone-600 px-1 rounded">{key}: {val}</span>
                                     ))}
                                   </div>
                                 )}
                               </div>
                             </div>
                             <span className="text-stone-900 font-bold text-sm">${item.price * item.quantity}</span>
                          </div>
                       ))}
                       <div className="flex justify-between items-center mt-4 pt-3 border-t border-stone-200">
                         <span className="font-bold text-stone-800">Total Amount</span>
                         <span className="font-black text-amber-600 text-xl">${order.total}</span>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

        </main>
      </div>

      {/* --- ADD PRODUCT MODAL --- */}
      {isAddProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/70 backdrop-blur-sm" onClick={() => setIsAddProductModalOpen(false)}></div>
          <div className="bg-white rounded-2xl w-full max-w-2xl relative z-10 p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
             <button 
              onClick={() => setIsAddProductModalOpen(false)}
              type="button"
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-800 bg-stone-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-bold text-stone-900 mb-6 flex items-center">
              <Package className="w-6 h-6 mr-3 text-amber-600" /> Add New Product
            </h2>

            <form onSubmit={handleAddProductSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">Product Name</label>
                  <input 
                    type="text" 
                    required
                    className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                    value={newProduct.name}
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">Category</label>
                  <input 
                    type="text" 
                    required
                    className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                    value={newProduct.category}
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2">Description</label>
                <textarea 
                  required
                  rows={3}
                  className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                  value={newProduct.description}
                  onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                 <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">Price ($)</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    step="0.01"
                    className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                  />
                </div>
                 <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">Stock Quantity</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                    value={newProduct.stockQty}
                    onChange={e => setNewProduct({...newProduct, stockQty: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-bold text-stone-700 mb-2">Image URL</label>
                  <input 
                    type="text" 
                    required
                    className="w-full p-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
                    value={newProduct.image}
                    onChange={e => setNewProduct({...newProduct, image: e.target.value})}
                  />
                </div>
              </div>

              {/* Variants Section */}
              <div className="bg-stone-50 p-5 rounded-xl border border-stone-200">
                <div className="flex justify-between items-center mb-4">
                   <label className="block text-sm font-bold text-stone-700">Product Variants (Optional)</label>
                   <button 
                    type="button" 
                    onClick={handleAddVariant}
                    className="text-xs font-bold text-amber-600 bg-amber-100 px-3 py-1 rounded-full hover:bg-amber-200 transition-colors"
                   >
                     + Add Variant Group
                   </button>
                </div>
                
                {newProduct.variants.length === 0 && (
                  <p className="text-xs text-stone-400 text-center py-2">No variants added (e.g. Size, Color)</p>
                )}

                <div className="space-y-3">
                  {newProduct.variants.map((variant, index) => (
                    <div key={index} className="flex gap-3 items-start">
                      <div className="flex-1">
                        <input 
                          type="text" 
                          placeholder="Name (e.g. Size)"
                          className="w-full p-2 text-sm border border-stone-300 rounded-lg outline-none focus:border-amber-500"
                          value={variant.name}
                          onChange={e => handleVariantChange(index, 'name', e.target.value)}
                        />
                      </div>
                      <div className="flex-[2]">
                        <input 
                          type="text" 
                          placeholder="Options (comma separated, e.g. S, M, L)"
                          className="w-full p-2 text-sm border border-stone-300 rounded-lg outline-none focus:border-amber-500"
                          value={variant.options}
                          onChange={e => handleVariantChange(index, 'options', e.target.value)}
                        />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveVariant(index)}
                        className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAddProductModalOpen(false)}
                  className="px-6 py-3 font-bold text-stone-500 hover:bg-stone-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3 bg-stone-900 text-amber-500 font-bold rounded-xl hover:bg-stone-800 shadow-lg flex items-center"
                >
                  <Save className="w-4 h-4 mr-2" /> Save Product
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;