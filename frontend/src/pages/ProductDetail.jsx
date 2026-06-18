import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../services/api.js';

const sizes = ['S', 'M', 'L', 'XL'];

export default function ProductDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api.get(`/api/products/${id}`).then((data) => setProduct(data.product));
  }, [id]);

  if (!product) return <main className="mx-auto max-w-7xl px-4 py-12 font-bold">Cargando producto...</main>;

  const maxStock = Number(product[`stock_${size.toLowerCase()}`]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm"><ArrowLeft size={17} /> Volver</Link>
      <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-lg border border-zinc-200 bg-white p-8">
          <img
            className="jersey-shadow mx-auto h-[430px] max-h-[60vh] w-full object-contain"
            src={api.asset(product.imagen)}
            alt={product.nombre}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = api.fallbackImage();
            }}
          />
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-6 sm:p-8">
          <p className="text-sm font-black uppercase text-emerald-600">{product.equipo}</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">{product.nombre}</h1>
          <p className="mt-4 text-zinc-600">{product.descripcion}</p>
          <p className="mt-6 text-4xl font-black">${Number(product.precio).toFixed(2)}</p>

          <div className="mt-8">
            <p className="mb-3 text-sm font-black uppercase text-zinc-500">Talla</p>
            <div className="grid grid-cols-4 gap-2">
              {sizes.map((option) => {
                const stock = Number(product[`stock_${option.toLowerCase()}`]);
                return (
                  <button key={option} disabled={stock === 0} onClick={() => setSize(option)} className={`rounded-md border px-4 py-3 font-black ${size === option ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 bg-zinc-50'} disabled:opacity-35`}>
                    {option}
                    <span className="block text-xs font-semibold">{stock}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 w-full items-center justify-between rounded-md border border-zinc-200 sm:w-36">
              <button className="grid h-full w-12 place-items-center" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={17} /></button>
              <b>{quantity}</b>
              <button className="grid h-full w-12 place-items-center" onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}><Plus size={17} /></button>
            </div>
            <button disabled={maxStock === 0} onClick={() => add(product, size, quantity)} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-emerald-500 px-5 font-black text-white disabled:bg-zinc-300">
              <ShoppingBag size={18} /> Agregar al carrito
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
