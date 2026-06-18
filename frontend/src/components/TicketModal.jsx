import { X } from 'lucide-react';

export default function TicketModal({ ticket, onClose }) {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/60 p-4">
      <section className="ticket-print w-full max-w-md rounded-lg bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-dashed border-zinc-300 pb-4">
          <div>
            <p className="text-xs font-black uppercase text-emerald-600">Ticket de compra</p>
            <h2 className="text-2xl font-black">Cancha Elite</h2>
          </div>
          <button className="grid h-9 w-9 place-items-center rounded-full bg-zinc-100" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-2 py-4 text-sm">
          <p><b>Pedido:</b> #{ticket.id}</p>
          <p><b>Fecha:</b> {ticket.fecha}</p>
          <p><b>Cliente:</b> {ticket.cliente}</p>
          <p><b>Pago:</b> {ticket.metodo_pago}</p>
        </div>
        <div className="space-y-3 border-y border-dashed border-zinc-300 py-4">
          {ticket.items.map((item) => (
            <div key={`${item.producto_id}-${item.talla}`} className="flex justify-between gap-3 text-sm">
              <span>{item.cantidad} x {item.nombre} ({item.talla})</span>
              <b>${Number(item.subtotal).toFixed(2)}</b>
            </div>
          ))}
        </div>
        <div className="flex justify-between pt-5 text-xl font-black">
          <span>Total</span>
          <span>${Number(ticket.total).toFixed(2)}</span>
        </div>
        <button onClick={() => window.print()} className="mt-5 w-full rounded-md bg-zinc-950 px-4 py-3 text-sm font-bold text-white">Imprimir ticket</button>
      </section>
    </div>
  );
}
