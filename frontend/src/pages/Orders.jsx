import { ReceiptText } from 'lucide-react';
import { useEffect, useState } from 'react';
import TicketModal from '../components/TicketModal.jsx';
import { api } from '../services/api.js';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    api.get('/api/orders').then((data) => setOrders(data.orders));
  }, []);

  async function openTicket(id) {
    const data = await api.get(`/api/ticket/${id}`);
    setTicket(data.ticket);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <h1 className="text-4xl font-black tracking-tight">Historial de compras</h1>
      <section className="mt-8 space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-black uppercase text-emerald-600">Pedido #{order.id}</p>
                <h2 className="text-xl font-black">${Number(order.total).toFixed(2)} · {order.estado}</h2>
                <p className="text-sm font-semibold text-zinc-500">{order.fecha_pedido}</p>
              </div>
              <button onClick={() => openTicket(order.id)} className="flex items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 py-3 text-sm font-bold text-white"><ReceiptText size={17} /> Ver ticket</button>
            </div>
            <div className="mt-4 grid gap-2">
              {order.items.map((item) => (
                <p key={`${order.id}-${item.producto_id}-${item.talla}`} className="text-sm font-semibold text-zinc-600">{item.cantidad} x {item.nombre} · talla {item.talla}</p>
              ))}
            </div>
          </article>
        ))}
        {orders.length === 0 && <p className="rounded-lg border border-zinc-200 bg-white p-8 text-center font-bold">Aún no hay compras registradas.</p>}
      </section>
      <TicketModal ticket={ticket} onClose={() => setTicket(null)} />
    </main>
  );
}
