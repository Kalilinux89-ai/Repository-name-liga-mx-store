import { CreditCard, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StripeDemoCheckout from '../components/StripeDemoCheckout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../services/api.js';

export default function Cart() {
  const { user } = useAuth();
  const { items, total, update, remove, loadCart, clearGuest } = useCart();
  const [error, setError] = useState('');
  const [checkoutSession, setCheckoutSession] = useState(null);
  const navigate = useNavigate();

  async function checkout() {
    setError('');
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const payment = await api.post('/api/payments/create', { total });
      setCheckoutSession(payment);
    } catch (err) {
      setError(err.message);
    }
  }

  async function approveDemoPayment() {
    const data = await api.post('/api/orders', { metodo_pago: 'stripe_demo' });
    clearGuest();
    await loadCart();
    setTimeout(() => navigate('/pedidos'), 1600);
    return data.ticket;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <h1 className="text-4xl font-black tracking-tight">Carrito</h1>
      {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
      {items.length === 0 ? (
        <section className="mt-8 rounded-lg border border-zinc-200 bg-white p-10 text-center">
          <p className="text-lg font-bold">Tu carrito está vacío.</p>
          <Link className="mt-5 inline-block rounded-md bg-zinc-950 px-5 py-3 text-sm font-bold text-white" to="/">Ver catálogo</Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="space-y-3">
            {items.map((item) => (
              <article key={`${item.producto_id}-${item.talla}`} className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[96px_1fr_auto]">
                <img className="h-24 w-24 object-contain" src={api.asset(item.producto.imagen)} alt={item.producto.nombre} />
                <div>
                  <p className="text-xs font-black uppercase text-emerald-600">{item.producto.equipo}</p>
                  <h2 className="text-lg font-black">{item.producto.nombre}</h2>
                  <p className="text-sm font-bold text-zinc-500">Talla {item.talla} · ${Number(item.producto.precio).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <input className="h-11 w-20 rounded-md border border-zinc-200 px-3 font-bold" type="number" min="1" value={item.cantidad} onChange={(event) => update(item.producto_id, item.talla, Number(event.target.value))} />
                  <button className="grid h-11 w-11 place-items-center rounded-md bg-zinc-100" onClick={() => remove(item.producto_id, item.talla)}><Trash2 size={18} /></button>
                </div>
              </article>
            ))}
          </section>
          <aside className="h-fit rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black">Resumen</h2>
            <div className="mt-5 flex justify-between text-sm font-bold text-zinc-600"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
            <div className="mt-2 flex justify-between text-sm font-bold text-zinc-600"><span>Envío demo</span><span>$0.00</span></div>
            <div className="mt-5 flex justify-between border-t border-zinc-200 pt-5 text-2xl font-black"><span>Total</span><span>${total.toFixed(2)}</span></div>
            <button onClick={checkout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-emerald-500 px-5 py-3 font-black text-white"><CreditCard size={18} /> Pagar</button>
            <p className="mt-3 text-xs font-semibold text-zinc-500">El pago se completa con Stripe Checkout en modo seguro.</p>
          </aside>
        </div>
      )}
      {checkoutSession && (
        <StripeDemoCheckout
          session={checkoutSession}
          items={items}
          total={total}
          user={user}
          onClose={() => setCheckoutSession(null)}
          onApproved={approveDemoPayment}
        />
      )}
    </main>
  );
}
