import { Edit3, PackagePlus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

const empty = {
  nombre: '',
  equipo: 'América',
  temporada: '2026',
  descripcion: '',
  precio: 1599,
  imagen: '/assets/jerseys/america.svg',
  stock_s: 5,
  stock_m: 5,
  stock_l: 5,
  stock_xl: 5,
};

const teams = ['América', 'Chivas', 'Cruz Azul', 'Pumas', 'Tigres', 'Monterrey', 'Toluca', 'Santos', 'Pachuca', 'León'];

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  async function load() {
    const [productData, orderData] = await Promise.all([api.get('/api/products'), api.get('/api/admin/orders')]);
    setProducts(productData.products);
    setOrders(orderData.orders);
  }

  useEffect(() => {
    load();
  }, []);

  function select(product) {
    setEditing(product.id);
    setForm({
      nombre: product.nombre,
      equipo: product.equipo,
      temporada: product.temporada,
      descripcion: product.descripcion,
      precio: product.precio,
      imagen: product.imagen,
      stock_s: product.stock_s,
      stock_m: product.stock_m,
      stock_l: product.stock_l,
      stock_xl: product.stock_xl,
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (editing) await api.put(`/api/products/${editing}`, form);
    else await api.post('/api/products', form);
    setForm(empty);
    setEditing(null);
    setMessage('Producto guardado correctamente.');
    await load();
  }

  async function destroy(id) {
    await api.delete(`/api/products/${id}`);
    await load();
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase text-emerald-600">Panel de administrador</p>
          <h1 className="text-4xl font-black tracking-tight">Productos, stock y pedidos</h1>
        </div>
        <button onClick={() => { setEditing(null); setForm(empty); }} className="flex items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 py-3 text-sm font-bold text-white"><PackagePlus size={17} /> Nuevo producto</button>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
        <form onSubmit={submit} className="h-fit rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">{editing ? 'Editar producto' : 'Agregar producto'}</h2>
          {message && <p className="mt-3 rounded-md bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{message}</p>}
          <label className="mt-4 block text-sm font-bold">Nombre
            <input className="mt-2 h-11 w-full rounded-md border border-zinc-200 px-3" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="block text-sm font-bold">Equipo
              <select className="mt-2 h-11 w-full rounded-md border border-zinc-200 px-3" value={form.equipo} onChange={(e) => setForm({ ...form, equipo: e.target.value })}>
                {teams.map((team) => <option key={team}>{team}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold">Temporada
              <input className="mt-2 h-11 w-full rounded-md border border-zinc-200 px-3" value={form.temporada} onChange={(e) => setForm({ ...form, temporada: e.target.value })} />
            </label>
          </div>
          <label className="mt-4 block text-sm font-bold">Descripción
            <textarea className="mt-2 min-h-24 w-full rounded-md border border-zinc-200 px-3 py-2" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="block text-sm font-bold">Precio
              <input type="number" className="mt-2 h-11 w-full rounded-md border border-zinc-200 px-3" value={form.precio} onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })} />
            </label>
            <label className="block text-sm font-bold">Imagen
              <input className="mt-2 h-11 w-full rounded-md border border-zinc-200 px-3" value={form.imagen} onChange={(e) => setForm({ ...form, imagen: e.target.value })} />
            </label>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {['s', 'm', 'l', 'xl'].map((size) => (
              <label key={size} className="block text-xs font-black uppercase">Stock {size}
                <input type="number" className="mt-2 h-11 w-full rounded-md border border-zinc-200 px-2" value={form[`stock_${size}`]} onChange={(e) => setForm({ ...form, [`stock_${size}`]: Number(e.target.value) })} />
              </label>
            ))}
          </div>
          <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 py-3 font-black text-white"><Save size={17} /> Guardar</button>
        </form>

        <section className="space-y-3">
          {products.map((product) => (
            <article key={product.id} className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-[90px_1fr_auto]">
              <img className="h-24 w-24 object-contain" src={api.asset(product.imagen)} alt={product.nombre} />
              <div>
                <p className="text-xs font-black uppercase text-emerald-600">{product.equipo}</p>
                <h3 className="text-lg font-black">{product.nombre}</h3>
                <p className="text-sm font-semibold text-zinc-500">S:{product.stock_s} M:{product.stock_m} L:{product.stock_l} XL:{product.stock_xl} · ${Number(product.precio).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => select(product)} className="grid h-11 w-11 place-items-center rounded-md bg-zinc-100"><Edit3 size={18} /></button>
                <button onClick={() => destroy(product.id)} className="grid h-11 w-11 place-items-center rounded-md bg-red-50 text-red-700"><Trash2 size={18} /></button>
              </div>
            </article>
          ))}
        </section>
      </section>

      <section className="mt-10 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black">Gestión de pedidos</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase text-zinc-500">
              <tr><th className="py-3">Pedido</th><th>Cliente</th><th>Estado</th><th>Total</th><th>Fecha</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-t border-zinc-100">
                  <td className="py-3 font-black">#{order.id}</td>
                  <td>{order.cliente}</td>
                  <td>{order.estado}</td>
                  <td className="font-black">${Number(order.total).toFixed(2)}</td>
                  <td>{order.fecha_pedido}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
