import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Product, CartItem } from '../types';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, selectedVariants?: Record<string, string>) => void;
  removeFromCart: (productId: string, selectedVariants?: Record<string, string>) => void;
  clearCart: () => void;
  cartTotal: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  // Helper to check if two variants objects are equal
  const areVariantsEqual = (v1?: Record<string, string>, v2?: Record<string, string>) => {
    const s1 = JSON.stringify(v1 || {});
    const s2 = JSON.stringify(v2 || {});
    return s1 === s2;
  };

  const addToCart = (product: Product, selectedVariants?: Record<string, string>) => {
    setItems(prev => {
      const existing = prev.find(item => 
        item.id === product.id && areVariantsEqual(item.selectedVariants, selectedVariants)
      );

      if (existing) {
        return prev.map(item => 
          (item.id === product.id && areVariantsEqual(item.selectedVariants, selectedVariants))
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1, selectedVariants }];
    });
  };

  const removeFromCart = (productId: string, selectedVariants?: Record<string, string>) => {
    setItems(prev => prev.filter(item => 
      !(item.id === productId && areVariantsEqual(item.selectedVariants, selectedVariants))
    ));
  };

  const clearCart = () => setItems([]);

  const cartTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, cartTotal, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};