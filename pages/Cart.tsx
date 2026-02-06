import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Trash2, CreditCard, ShoppingBag, ArrowLeft } from 'lucide-react';
import { MockApi } from '../services/mockApi';

interface CartProps {
  onContinueShopping: () => void;
}

const Cart: React.FC<CartProps> = ({ onContinueShopping }) => {
  const { items, removeFromCart, cartTotal, clearCart } = useCart();
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details' | 'success'>('cart');
  const [formData, setFormData] = useState({ name: '', email: '', address: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      await MockApi.createOrder({
        customerName: formData.name,
        customerEmail: formData.email,
        customerAddress: formData.address,
        items: items,
        total: cartTotal
      });
      clearCart();
      setCheckoutStep('success');
    } catch (error) {
      alert("Order failed: " + error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && checkoutStep !== 'success') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <div className="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-stone-300" />
        </div>
        <h2 className="text-2xl font-bold text-stone-800 mb-2">កន្ត្រកទំនិញរបស់អ្នកទទេ</h2>
        <p className="text-stone-500 mb-8">អ្នកមិនទាន់បានបន្ថែមផលិតផលណាមួយនៅឡើយទេ។</p>
        <button 
          onClick={onContinueShopping}
          className="px-8 py-3 bg-amber-600 text-white rounded-full hover:bg-amber-700 font-bold shadow-lg shadow-amber-200"
        >
          ចាប់ផ្តើមទិញទំនិញ
        </button>
      </div>
    );
  }

  if (checkoutStep === 'success') {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
         <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <CreditCard className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold mb-4 text-stone-800">ការកុម្ម៉ង់ជោគជ័យ!</h2>
        <p className="text-stone-600 mb-8 leading-relaxed">
          សូមអរគុណសម្រាប់ការគាំទ្រ។ យើងនឹងធ្វើការដឹកជញ្ជូនទៅកាន់ {formData.address} ឆាប់ៗនេះ។
        </p>
        <button 
          onClick={onContinueShopping}
          className="px-8 py-3 bg-stone-900 text-white rounded-full hover:bg-stone-800 font-bold"
        >
          ត្រឡប់ទៅហាង
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 grid md:grid-cols-12 gap-8">
      {/* Left Column: Cart Items or Form */}
      <div className="md:col-span-7 lg:col-span-8">
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
          {checkoutStep === 'cart' ? (
            <>
              <h2 className="text-xl font-bold mb-6 text-stone-800">កន្ត្រកទំនិញ ({items.length})</h2>
              <div className="space-y-6">
                {items.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex gap-4 border-b border-stone-100 pb-6 last:border-0 last:pb-0">
                    <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-xl bg-stone-100" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-stone-800 text-lg">{item.name}</h3>
                        <span className="font-bold text-amber-700 text-lg">${item.price * item.quantity}</span>
                      </div>
                      
                      {/* Variant Display */}
                      {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {Object.entries(item.selectedVariants).map(([key, value]) => (
                            <span key={key} className="text-xs font-medium text-stone-500 bg-stone-50 px-2 py-1 rounded border border-stone-200">
                              {key}: <span className="text-stone-700 font-bold">{value}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <p className="text-sm text-stone-500 mb-3">{item.category}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-stone-600 font-medium bg-stone-100 px-3 py-1 rounded-lg">ចំនួន: {item.quantity}</span>
                        <button 
                          onClick={() => removeFromCart(item.id, item.selectedVariants)}
                          className="text-stone-400 hover:text-red-500 p-2 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <button 
                onClick={() => setCheckoutStep('cart')}
                className="flex items-center text-stone-500 hover:text-stone-800 mb-6 text-sm font-bold"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> ត្រឡប់ទៅកន្ត្រក
              </button>
              <h2 className="text-xl font-bold mb-6 text-stone-800">ព័ត៌មានដឹកជញ្ជូន</h2>
              <div className="space-y-5">
                 <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">ឈ្មោះពេញ</label>
                  <input 
                    type="text" 
                    className="w-full p-4 border border-stone-300 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                 <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">អ៊ីមែល</label>
                  <input 
                    type="email" 
                    className="w-full p-4 border border-stone-300 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                 <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">អាសយដ្ឋានដឹកជញ្ជូន</label>
                  <textarea 
                    rows={3}
                    className="w-full p-4 border border-stone-300 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Column: Summary */}
      <div className="md:col-span-5 lg:col-span-4">
        <div className="bg-stone-50 rounded-2xl p-8 border border-stone-200 sticky top-24">
          <h3 className="text-lg font-bold mb-6 text-stone-800">សង្ខេបការចំណាយ</h3>
          <div className="space-y-4 mb-8">
            <div className="flex justify-between text-stone-600">
              <span>ថ្លៃទំនិញ</span>
              <span className="font-medium">${cartTotal}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>ដឹកជញ្ជូន</span>
              <span className="font-medium text-green-600">ឥតគិតថ្លៃ</span>
            </div>
            <div className="flex justify-between font-bold text-xl text-stone-900 border-t border-stone-200 pt-4 mt-2">
              <span>សរុប</span>
              <span>${cartTotal}</span>
            </div>
          </div>

          {checkoutStep === 'cart' ? (
             <button
              onClick={() => setCheckoutStep('details')}
              className="w-full py-4 bg-stone-900 text-white rounded-xl hover:bg-stone-800 font-bold transition-colors shadow-lg"
            >
              បន្តទៅការទូទាត់
            </button>
          ) : (
             <button
              onClick={handleCheckout}
              disabled={isSubmitting || !formData.name || !formData.address}
              className={`w-full py-4 bg-amber-600 text-white rounded-xl hover:bg-amber-700 font-bold transition-colors shadow-lg shadow-amber-200 ${
                (isSubmitting || !formData.name || !formData.address) ? 'opacity-50 cursor-not-allowed shadow-none' : ''
              }`}
            >
              {isSubmitting ? 'កំពុងដំណើរការ...' : `ទូទាត់ប្រាក់ $${cartTotal}`}
            </button>
          )}
          
          <p className="text-[10px] text-center text-stone-400 mt-6">
            ការទូទាត់មានសុវត្ថិភាព 100% តាមរយៈ MockPay
          </p>
        </div>
      </div>
    </div>
  );
};

export default Cart;