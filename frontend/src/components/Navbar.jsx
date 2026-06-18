import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, ShoppingBag, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const navClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:bg-white'}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  function exit() {
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#f6f7f4]/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-950 text-lg font-black text-emerald-300">CE</span>
          <span>
            <span className="block text-base font-black tracking-tight">Cancha Elite</span>
            <span className="block text-xs font-semibold uppercase text-zinc-500">Liga MX Store</span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          <NavLink className={navClass} to="/">Catálogo</NavLink>
          {user && <NavLink className={navClass} to="/pedidos">Pedidos</NavLink>}
          {isAdmin && <NavLink className={navClass} to="/admin">Admin</NavLink>}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link to="/carrito" className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-zinc-900 shadow-sm">
            <ShoppingBag size={19} />
            {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-500 px-1 text-xs font-black text-white">{count}</span>}
          </Link>
          {user ? (
            <>
              <span className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold shadow-sm">
                {isAdmin ? <ShieldCheck size={16} /> : <UserRound size={16} />}
                {user.nombre}
              </span>
              <button onClick={exit} className="grid h-10 w-10 place-items-center rounded-full bg-zinc-950 text-white">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-zinc-950 px-5 py-2 text-sm font-bold text-white">Entrar</Link>
          )}
        </div>

        <button className="grid h-10 w-10 place-items-center rounded-full bg-white md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-zinc-200 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink onClick={() => setOpen(false)} className={navClass} to="/">Catálogo</NavLink>
            <NavLink onClick={() => setOpen(false)} className={navClass} to="/carrito">Carrito ({count})</NavLink>
            {user && <NavLink onClick={() => setOpen(false)} className={navClass} to="/pedidos">Pedidos</NavLink>}
            {isAdmin && <NavLink onClick={() => setOpen(false)} className={navClass} to="/admin">Admin</NavLink>}
            {user ? <button onClick={exit} className="rounded-full bg-zinc-950 px-4 py-2 text-left text-sm font-bold text-white">Cerrar sesión</button> : <NavLink className={navClass} to="/login">Entrar</NavLink>}
          </div>
        </div>
      )}
    </header>
  );
}
