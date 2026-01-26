'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface Client {
    id: string;
    name: string;
}

export default function NewSalePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  
  const [selectedClient, setSelectedClient] = useState('');
  const [cart, setCart] = useState<{ productId: string; quantity: number; unitPrice: number; name: string }[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
        const [productsRes, clientsRes] = await Promise.all([
            api.get('/products'),
            api.get('/clients')
        ]);
        setProducts(productsRes.data);
        setClients(clientsRes.data);
    } catch (error) {
        console.error("Error fetching data", error);
    }
  };

  const addToCart = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.productId === productId);
    if (existingItem) {
        if (existingItem.quantity + 1 > product.stock) {
            alert('Not enough stock');
            return;
        }
        setCart(cart.map(item => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
        if (product.stock < 1) {
            alert('Out of stock');
            return;
        }
        setCart([...cart, { productId, quantity: 1, unitPrice: product.price, name: product.name }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
      if (quantity < 1) return;
      
      const product = products.find(p => p.id === productId);
      if (!product || quantity > product.stock) {
          alert('Not enough stock');
          return;
      }
      
      setCart(cart.map(item => item.productId === productId ? { ...item, quantity } : item));
  };

  const total = cart.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

  const handleSubmit = async () => {
    if (cart.length === 0) return;
    setLoading(true);

    try {
      await api.post('/sales', {
        clientId: selectedClient || null,
        userId: 'admin-user-id', // TODO: Get from auth
        total,
        paymentMethod: 'CASH', // TODO: Select
        items: cart.map(({ productId, quantity, unitPrice }) => ({ productId, quantity, unitPrice }))
      });
      alert('Sale created successfully!');
      setCart([]);
      setSelectedClient('');
      fetchData(); // Refresh stock
    } catch (error) {
        console.error('Failed to create sale', error);
        alert('Failed to create sale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">New Sale</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Product Selection */}
        <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Products</h2>
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow dark:border-gray-800 dark:bg-gray-900">
                <ul className="divide-y divide-gray-200 dark:divide-gray-800">
                    {products.map(product => (
                        <li key={product.id} className="flex items-center justify-between p-4">
                            <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">${product.price} - Stock: {product.stock}</p>
                            </div>
                            <button
                                onClick={() => addToCart(product.id)}
                                className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                            >
                                Add
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        {/* Cart */}
        <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Cart</h2>
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Client (Optional)</label>
                    <select
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-800 dark:border-gray-700 p-2 border"
                        value={selectedClient}
                        onChange={(e) => setSelectedClient(e.target.value)}
                    >
                        <option value="">Guest</option>
                        {clients.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>

                {cart.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Cart is empty</p>
                ) : (
                    <ul className="divide-y divide-gray-200 dark:divide-gray-800 mb-4">
                        {cart.map(item => (
                            <li key={item.productId} className="flex items-center justify-between py-2">
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</p>
                                    <p className="text-xs text-gray-500">${item.unitPrice} x {item.quantity}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-2 py-1 bg-gray-200 rounded text-gray-700">-</button>
                                    <span className="text-sm text-gray-900 dark:text-white w-4 text-center">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-2 py-1 bg-gray-200 rounded text-gray-700">+</button>
                                    <button onClick={() => removeFromCart(item.productId)} className="text-red-600 text-sm ml-2">Remove</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-bold text-gray-900 dark:text-white">Total</span>
                        <span className="text-2xl font-bold text-indigo-600">${total.toFixed(2)}</span>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={loading || cart.length === 0}
                        className="w-full rounded-md bg-green-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-500 disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : 'Complete Sale'}
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
