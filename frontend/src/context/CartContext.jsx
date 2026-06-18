import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  async function loadCart() {
    if (!user) {
      setItems(JSON.parse(localStorage.getItem('guest_cart') || '[]'));
      return;
    }
    const data = await api.get('/api/cart');
    setItems(data.items);
  }

  useEffect(() => {
    loadCart().catch(() => setItems([]));
  }, [user?.id]);

  function persistGuest(next) {
    localStorage.setItem('guest_cart', JSON.stringify(next));
    setItems(next);
  }

  async function add(product, talla, cantidad = 1) {
    if (!user) {
      const key = `${product.id}-${talla}`;
      const current = JSON.parse(localStorage.getItem('guest_cart') || '[]');
      const existing = current.find((item) => `${item.producto_id}-${item.talla}` === key);
      const next = existing
        ? current.map((item) => (`${item.producto_id}-${item.talla}` === key ? { ...item, cantidad: item.cantidad + cantidad } : item))
        : [...current, { producto_id: product.id, producto: product, talla, cantidad }];
      persistGuest(next);
      return;
    }
    await api.post('/api/cart', { producto_id: product.id, talla, cantidad });
    await loadCart();
  }

  async function update(productoId, talla, cantidad) {
    if (!user) {
      persistGuest(items.map((item) => (item.producto_id === productoId && item.talla === talla ? { ...item, cantidad } : item)));
      return;
    }
    await api.put('/api/cart', { producto_id: productoId, talla, cantidad });
    await loadCart();
  }

  async function remove(productoId, talla) {
    if (!user) {
      persistGuest(items.filter((item) => !(item.producto_id === productoId && item.talla === talla)));
      return;
    }
    await api.delete(`/api/cart?producto_id=${productoId}&talla=${talla}`);
    await loadCart();
  }

  function clearGuest() {
    localStorage.removeItem('guest_cart');
    setItems([]);
  }

  const total = items.reduce((sum, item) => sum + Number(item.producto.precio) * item.cantidad, 0);
  const count = items.reduce((sum, item) => sum + item.cantidad, 0);
  const value = useMemo(() => ({ items, total, count, add, update, remove, loadCart, clearGuest }), [items, total, count, user]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
