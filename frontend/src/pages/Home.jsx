import { Search, SlidersHorizontal, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { api } from '../services/api.js';

const teams = ['Todos', 'América', 'Chivas', 'Cruz Azul', 'Pumas', 'Tigres', 'Monterrey', 'Toluca', 'Santos', 'Pachuca', 'León'];
const sizes = ['Todas', 'S', 'M', 'L', 'XL'];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [team, setTeam] = useState('Todos');
  const [size, setSize] = useState('Todas');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/products').then((data) => setProducts(data.products)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const matchesTeam = team === 'Todos' || product.equipo === team;
      const matchesSize = size === 'Todas' || Number(product[`stock_${size.toLowerCase()}`]) > 0;
      const text = `${product.nombre} ${product.equipo}`.toLowerCase();
      return matchesTeam && matchesSize && text.includes(query.toLowerCase());
    });
  }, [products, team, size, query]);

  return (
    <main>
      <section className="relative overflow-hidden bg-zinc-950 text-white">
        <div className="pitch-grid absolute inset-0 opacity-50" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f6f7f4] to-transparent" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <span className="mb-5 flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-emerald-200">
              <Trophy size={17} /> Camisas oficiales estilo Liga MX
            </span>
            <h1 className="max-w-3xl text-4xl font-black leading-[1.03] tracking-tight sm:text-6xl">La tienda para armar tu colección de jornada.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-300">
              Catálogo con inventario por talla, pedidos, ticket de compra, panel admin y pago Stripe con modo demo para presentar en examen.
            </p>
          </div>
          <div className="grid grid-cols-3 items-end gap-3 sm:gap-5">
            {products.slice(0, 3).map((product, index) => (
              <img
                key={product.id}
                src={api.asset(product.imagen)}
                alt={product.nombre}
                className={`jersey-shadow h-56 w-full object-contain sm:h-72 ${index === 1 ? 'mb-10 scale-110' : ''}`}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = api.fallbackImage();
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <div className="mb-7 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
            <label className="flex items-center gap-3 rounded-md border border-zinc-200 bg-zinc-50 px-4">
              <Search size={18} className="text-zinc-500" />
              <input className="h-12 w-full bg-transparent text-sm font-semibold outline-none" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por equipo o camisa" />
            </label>
            <label className="flex items-center gap-3 rounded-md border border-zinc-200 bg-zinc-50 px-4">
              <SlidersHorizontal size={18} className="text-zinc-500" />
              <select className="h-12 bg-transparent text-sm font-bold outline-none" value={team} onChange={(event) => setTeam(event.target.value)}>
                {teams.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
            <select className="h-12 rounded-md border border-zinc-200 bg-zinc-50 px-4 text-sm font-bold outline-none" value={size} onChange={(event) => setSize(event.target.value)}>
              {sizes.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
        </div>

        {loading ? <p className="py-12 text-center font-bold">Cargando catálogo...</p> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>
    </main>
  );
}
