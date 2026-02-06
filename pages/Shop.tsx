import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { MockApi } from '../services/mockApi';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Tag, X, Check } from 'lucide-react';

const Shop: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  
  // Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadProducts = async () => {
      const data = await MockApi.getProducts();
      setProducts(data);
      setLoading(false);
    };
    loadProducts();
  }, []);

  const handleAddToCartClick = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      // Open modal for selection
      setSelectedProduct(product);
      // Reset options
      const initialOptions: Record<string, string> = {};
      product.variants.forEach(v => {
        initialOptions[v.name] = ''; // Or select first option by default: v.options[0]
      });
      setSelectedOptions(initialOptions);
    } else {
      // Add directly
      addToCart(product);
    }
  };

  const confirmAddToCart = () => {
    if (selectedProduct) {
      addToCart(selectedProduct, selectedOptions);
      setSelectedProduct(null);
      setSelectedOptions({});
    }
  };

  const isOptionSelected = (variantName: string, option: string) => {
    return selectedOptions[variantName] === option;
  };

  const toggleOption = (variantName: string, option: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [variantName]: option
    }));
  };

  const areAllOptionsSelected = () => {
    if (!selectedProduct?.variants) return true;
    return selectedProduct.variants.every(v => selectedOptions[v.name]);
  };

  if (loading) return <div className="text-center py-20 text-stone-500 animate-pulse">កំពុងទាញយកទិន្នន័យ...</div>;

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-4">
        <div>
           <h1 className="text-3xl font-bold text-stone-800 mb-2">ផលិតផលសម្រស់</h1>
           <p className="text-stone-500 text-sm">គុណភាពខ្ពស់ សម្រាប់សុខភាព និងសម្រស់</p>
        </div>
        
        <div className="flex gap-2">
            <span className="px-4 py-2 bg-white border border-stone-200 rounded-full text-sm font-bold text-stone-600 hover:border-amber-500 hover:text-amber-700 cursor-pointer transition-colors shadow-sm">Hair Care</span>
            <span className="px-4 py-2 bg-white border border-stone-200 rounded-full text-sm font-bold text-stone-600 hover:border-amber-500 hover:text-amber-700 cursor-pointer transition-colors shadow-sm">Styling</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map(product => (
          <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group">
            <div className="h-56 overflow-hidden bg-stone-100 relative">
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
              />
              {product.stockQty < 5 && product.stockQty > 0 && (
                <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-md">
                  ជិតអស់ស្តុក
                </span>
              )}
               {product.stockQty === 0 && (
                <div className="absolute inset-0 bg-stone-900/60 flex items-center justify-center">
                  <span className="bg-white text-stone-900 text-xs font-bold px-4 py-2 rounded-lg shadow-lg">
                    អស់ស្តុក
                  </span>
                </div>
              )}
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                 <Tag className="w-3 h-3 text-amber-500" />
                 <span className="text-[10px] text-stone-400 uppercase tracking-widest font-bold">{product.category}</span>
              </div>
              <h3 className="font-bold text-stone-800 text-lg mb-2 leading-snug">{product.name}</h3>
              <p className="text-stone-500 text-sm mb-6 line-clamp-2 leading-relaxed">{product.description}</p>
              
              <div className="mt-auto flex justify-between items-center pt-4 border-t border-stone-100">
                <div>
                   <span className="text-xl font-bold text-amber-700">${product.price}</span>
                   {product.variants && (
                     <span className="block text-[10px] text-stone-400 font-medium">
                       {product.variants.length} ជម្រើស
                     </span>
                   )}
                </div>
                <button
                  onClick={() => handleAddToCartClick(product)}
                  disabled={product.stockQty === 0}
                  className={`p-3 rounded-full transition-all ${
                    product.stockQty > 0
                      ? 'bg-stone-900 text-white hover:bg-amber-600 shadow-md hover:shadow-lg'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                  aria-label="Add to cart"
                >
                  <ShoppingCart className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Variant Selection Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}></div>
          <div className="bg-white rounded-3xl w-full max-w-md relative z-10 p-6 shadow-2xl animate-float">
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-800 bg-stone-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl font-bold text-stone-800 mb-1">{selectedProduct.name}</h3>
              <p className="text-amber-600 font-bold text-lg">${selectedProduct.price}</p>
            </div>

            <div className="space-y-6 mb-8">
              {selectedProduct.variants?.map(variant => (
                <div key={variant.name}>
                  <label className="block text-sm font-bold text-stone-700 mb-3">{variant.name}</label>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map(option => (
                      <button
                        key={option}
                        onClick={() => toggleOption(variant.name, option)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                          isOptionSelected(variant.name, option)
                            ? 'border-amber-500 bg-amber-50 text-amber-800 shadow-sm'
                            : 'border-stone-200 text-stone-600 hover:border-stone-300'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={confirmAddToCart}
              disabled={!areAllOptionsSelected()}
              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                areAllOptionsSelected()
                  ? 'bg-stone-900 text-white hover:bg-stone-800 shadow-lg'
                  : 'bg-stone-200 text-stone-400 cursor-not-allowed'
              }`}
            >
              <Check className="w-5 h-5" /> Add to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shop;