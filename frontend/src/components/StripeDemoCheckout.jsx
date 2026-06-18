import { Check, Lock, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { api } from '../services/api.js';

const APPROVED_CARD = '4242424242424242';
const DECLINED_CARD = '4000000000000002';

function formatCard(value) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

function onlyDigits(value, maxLength) {
  return value.replace(/\D/g, '').slice(0, maxLength);
}

export default function StripeDemoCheckout({ session, items, total, user, onClose, onApproved }) {
  const [form, setForm] = useState({
    email: user?.email || '',
    name: '',
    card: '',
    expiry: '',
    cvc: '',
    country: 'México',
  });
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle');
  const [orderId, setOrderId] = useState(null);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + Number(item.producto.precio) * item.cantidad, 0), [items]);
  const shipping = 0;
  const cardDigits = form.card.replace(/\D/g, '');

  async function submit(event) {
    event.preventDefault();
    setError('');

    if (!form.email.includes('@') || !form.name.trim() || form.expiry.replace(/\D/g, '').length !== 4 || form.cvc.length < 3) {
      setError('Revisa los datos de pago. Todos los campos deben estar completos.');
      return;
    }

    if (cardDigits === DECLINED_CARD) {
      setError('Tu tarjeta fue rechazada. Usa otra tarjeta o contacta a tu banco.');
      return;
    }

    if (cardDigits !== APPROVED_CARD) {
      setError('Número de tarjeta inválido para esta simulación. Usa 4242 4242 4242 4242 para aprobar o 4000 0000 0000 0002 para rechazar.');
      return;
    }

    setStatus('processing');

    try {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const ticket = await onApproved(session.session_id);
      setOrderId(ticket.id);
      setStatus('success');
    } catch (err) {
      setStatus('idle');
      setError(err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#f6f8fb]">
      <div className="grid min-h-screen lg:grid-cols-[44%_56%]">
        <aside className="bg-[#f7f9fc] px-5 py-6 sm:px-10 lg:px-14 lg:py-12">
          <div className="mx-auto max-w-md">
            <button onClick={onClose} className="mb-10 flex items-center gap-2 text-sm font-semibold text-slate-500">
              <X size={17} />
              Volver
            </button>
            <div className="flex items-center gap-2 text-lg font-black text-[#635bff]">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-[#635bff] text-sm text-white">S</span>
              Stripe Demo
            </div>
            <p className="mt-8 text-sm font-semibold text-slate-500">Pagar a Cancha Elite</p>
            <h1 className="mt-2 text-4xl font-bold tracking-normal text-slate-950">${total.toFixed(2)}</h1>

            <div className="mt-8 space-y-4">
              {items.map((item) => (
                <div key={`${item.producto_id}-${item.talla}`} className="flex gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-md border border-slate-200 bg-white">
                    <img className="h-11 w-11 object-contain" src={api.asset(item.producto.imagen)} alt="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{item.producto.nombre}</p>
                    <p className="text-sm font-semibold text-slate-500">Talla {item.talla} · Cantidad {item.cantidad}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">${(Number(item.producto.precio) * item.cantidad).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-3 border-t border-slate-200 pt-5 text-sm">
              <div className="flex justify-between font-semibold text-slate-600"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between font-semibold text-slate-600"><span>Envío</span><span>${shipping.toFixed(2)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-4 text-base font-bold text-slate-950"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
          </div>
        </aside>

        <section className="bg-white px-5 py-6 shadow-[0_0_28px_rgba(15,23,42,0.08)] sm:px-10 lg:px-16 lg:py-12">
          <div className="mx-auto max-w-md">
            {status === 'success' ? (
              <div className="flex min-h-[560px] flex-col items-center justify-center text-center">
                <div className="grid h-20 w-20 animate-[ping_0.7s_ease-out_1] place-items-center rounded-full bg-emerald-100 text-emerald-600">
                  <Check size={42} strokeWidth={3} />
                </div>
                <h2 className="mt-7 text-2xl font-bold text-slate-950">Pago procesado correctamente</h2>
                <p className="mt-3 text-sm font-semibold text-slate-500">Orden #{orderId} generada. Te redirigiremos al historial de pedidos.</p>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-950">Pagar con tarjeta</h2>
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-500"><Lock size={14} /> Demo seguro</span>
                </div>

                {error && <p className="mb-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

                <label className="block text-sm font-bold text-slate-700">
                  Correo electrónico
                  <input className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-slate-950 outline-none transition focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/20" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </label>

                <label className="mt-5 block text-sm font-bold text-slate-700">
                  Información de la tarjeta
                  <input className="mt-2 h-12 w-full rounded-t-md border border-slate-300 px-3 text-slate-950 outline-none transition focus:z-10 focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/20" placeholder="1234 1234 1234 1234" inputMode="numeric" value={form.card} onChange={(e) => setForm({ ...form, card: formatCard(e.target.value) })} />
                  <div className="-mt-px grid grid-cols-2">
                    <input className="h-12 rounded-bl-md border border-slate-300 px-3 text-slate-950 outline-none transition focus:z-10 focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/20" placeholder="MM / AA" inputMode="numeric" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })} />
                    <input className="-ml-px h-12 rounded-br-md border border-slate-300 px-3 text-slate-950 outline-none transition focus:z-10 focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/20" placeholder="CVC" inputMode="numeric" value={form.cvc} onChange={(e) => setForm({ ...form, cvc: onlyDigits(e.target.value, 4) })} />
                  </div>
                </label>

                <label className="mt-5 block text-sm font-bold text-slate-700">
                  Nombre del titular
                  <input className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-slate-950 outline-none transition focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/20" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </label>

                <label className="mt-5 block text-sm font-bold text-slate-700">
                  País o región
                  <select className="mt-2 h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-slate-950 outline-none transition focus:border-[#635bff] focus:ring-2 focus:ring-[#635bff]/20" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>
                    <option>México</option>
                    <option>Estados Unidos</option>
                    <option>Canadá</option>
                    <option>España</option>
                  </select>
                </label>

                <button disabled={status === 'processing'} className="mt-7 h-12 w-full rounded-md bg-[#635bff] px-4 font-bold text-white transition hover:bg-[#5147e8] disabled:cursor-wait disabled:opacity-70">
                  {status === 'processing' ? 'Procesando...' : `Pagar $${total.toFixed(2)}`}
                </button>

                <p className="mt-4 text-center text-xs font-semibold text-slate-500">Simulación académica. No ingreses datos reales ni se realizará ningún cargo.</p>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
