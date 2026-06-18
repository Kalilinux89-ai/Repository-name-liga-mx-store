import { Eye, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const lowStock = Number(product.stock_total) <= 8;

  return (
    <article className="group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/producto/${product.id}`} className="block bg-gradient-to-br from-zinc-100 to-white p-6">
        <img
          className="jersey-shadow mx-auto h-56 w-full object-contain transition group-hover:scale-105"
          src={api.asset(product.imagen)}
          alt={product.nombre}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = api.fallbackImage();
          }}
        />
      </Link>
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase text-emerald-600">{product.equipo}</p>
            <h3 className="mt-1 text-lg font-black leading-tight">{product.nombre}</h3>
          </div>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-700">{product.temporada}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-black">${Number(product.precio).toFixed(2)}</span>
          <span className={`text-sm font-bold ${lowStock ? 'text-amber-600' : 'text-zinc-500'}`}>{product.stock_total} disponibles</span>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button onClick={() => add(product, 'M', 1)} className="flex items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 py-3 text-sm font-bold text-white">
            <ShoppingBag size={17} /> Agregar M
          </button>
          <Link to={`/producto/${product.id}`} className="grid h-12 w-12 place-items-center rounded-md border border-zinc-200 text-zinc-800">
            <Eye size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
