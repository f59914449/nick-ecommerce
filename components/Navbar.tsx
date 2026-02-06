import React, { useState } from 'react';
import { Menu, X, ShoppingBag, Scissors, LayoutDashboard } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { itemCount } = useCart();

  const navItems = [
    { id: 'home', label: 'ទំព័រដើម (Home)', icon: null },
    { id: 'book', label: 'កក់សេវាកម្ម (Book)', icon: Scissors },
    { id: 'shop', label: 'ហាងទំនិញ (Shop)', icon: null },
  ];

  const handleNav = (page: string) => {
    onNavigate(page);
    setIsOpen(false);
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b-4 border-amber-600 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center cursor-pointer gap-3 group" onClick={() => handleNav('home')}>
             <div className="relative w-12 h-12 flex items-center justify-center">
               <div className="absolute inset-0 bg-khmer-red rounded-lg transform rotate-3 group-hover:rotate-6 transition-transform"></div>
               <div className="absolute inset-0 bg-khmer-gold rounded-lg transform -rotate-3 group-hover:-rotate-6 transition-transform opacity-80"></div>
               <div className="relative w-full h-full bg-stone-900 rounded-lg flex items-center justify-center text-amber-500 font-bold text-xl border border-amber-500">
                 K
               </div>
             </div>
             <div className="flex flex-col">
               <span className="text-2xl font-bold text-stone-900 leading-none tracking-tight group-hover:text-amber-700 transition-colors">ខ្មែរសាឡន</span>
               <span className="text-[10px] text-amber-600 font-bold tracking-[0.2em] uppercase">Khmer Salon</span>
             </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex items-center px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${
                  currentPage === item.id 
                    ? 'bg-khmer-red text-white shadow-lg shadow-red-900/20 transform scale-105' 
                    : 'text-stone-600 hover:text-amber-800 hover:bg-orange-50'
                }`}
              >
                {item.icon && <item.icon className="w-4 h-4 mr-2" />}
                {item.label}
              </button>
            ))}

            <div className="h-8 w-px bg-stone-200 mx-2"></div>

            <button
              onClick={() => handleNav('cart')}
              className="relative p-3 text-stone-600 hover:text-amber-700 transition-colors rounded-full hover:bg-orange-50"
            >
              <ShoppingBag className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full border-2 border-white">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleNav('admin')}
              className={`ml-2 flex items-center px-4 py-2 rounded-lg text-sm font-medium border border-stone-200 transition-colors ${
                currentPage === 'admin'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              គ្រប់គ្រង
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
             <button
              onClick={() => handleNav('cart')}
              className="relative p-2 mr-4 text-stone-600 hover:text-amber-700"
            >
              <ShoppingBag className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-stone-600 hover:text-amber-700 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b-4 border-amber-600">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`block w-full text-left px-4 py-4 rounded-xl text-base font-bold shadow-sm ${
                  currentPage === item.id
                    ? 'bg-khmer-red text-white'
                    : 'text-stone-600 bg-stone-50 hover:bg-orange-50 hover:text-amber-800'
                }`}
              >
                <div className="flex items-center">
                   {item.icon && <item.icon className="w-5 h-5 mr-3" />}
                   {item.label}
                </div>
              </button>
            ))}
             <button
                onClick={() => handleNav('admin')}
                className="block w-full text-left px-4 py-4 rounded-xl text-base font-medium text-stone-600 bg-stone-50 mt-4"
              >
                <div className="flex items-center">
                  <LayoutDashboard className="w-5 h-5 mr-3" />
                  គ្រប់គ្រង (Admin)
                </div>
              </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;