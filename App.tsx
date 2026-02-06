import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Booking from './pages/Booking';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import AdminDashboard from './pages/AdminDashboard';
import { CartProvider } from './context/CartContext';

// Simple Router implementation since we are in a SPA without React Router DOM setup in prompt
const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={setCurrentPage} />;
      case 'book':
        return <Booking />;
      case 'shop':
        return <Shop />;
      case 'cart':
        return <Cart onContinueShopping={() => setCurrentPage('shop')} />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Home onNavigate={setCurrentPage} />;
    }
  };

  return (
    <CartProvider>
      <div className="min-h-screen bg-white">
        <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
        <main>
          {renderPage()}
        </main>
        
        {/* Footer */}
        <footer className="bg-stone-900 text-stone-400 py-12 px-6 border-t border-stone-800">
          <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 text-sm">
            <div>
              <h4 className="text-white font-bold text-lg mb-4 text-amber-500">ខ្មែរសាឡន (Khmer Salon)</h4>
              <p>123 ផ្លូវព្រះស៊ីសុវត្ថិ, រាជធានីភ្នំពេញ</p>
              <p>កម្ពុជា, 12000</p>
              <p className="mt-2 text-stone-300">(855) 12-345-678</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">ម៉ោងធ្វើការ</h4>
              <p>ចន្ទ-សុក្រ: 9am - 7pm</p>
              <p>សៅរ៍: 10am - 5pm</p>
              <p>អាទិត្យ: បិទ</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">អំពីយើង</h4>
              <p className="mb-2">
                វេទិកាកក់ និងទិញផលិតផលសម្រស់ដែលបង្កើតឡើងសម្រាប់ប្រជាជនកម្ពុជា។
              </p>
              <p className="text-xs border-t border-stone-800 pt-2 mt-2">
                Designed for Cloud-Native Architecture. <br />
                <span className="text-amber-500">Firebase Firestore Connected</span>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
};

export default App;