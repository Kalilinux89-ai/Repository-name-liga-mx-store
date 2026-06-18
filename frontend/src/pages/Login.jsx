import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: 'admin@canchaelite.mx', password: 'admin123' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_430px] lg:px-8">
      <section className="hidden rounded-lg bg-zinc-950 p-10 text-white lg:block">
        <p className="text-sm font-black uppercase text-emerald-300">Acceso seguro</p>
        <h1 className="mt-3 text-5xl font-black tracking-tight">Administra compras, stock y catálogo en un solo sistema.</h1>
      </section>
      <form onSubmit={submit} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-black">Iniciar sesión</h1>
        {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
        <label className="mt-6 block text-sm font-bold">Correo
          <input className="mt-2 h-12 w-full rounded-md border border-zinc-200 px-4 outline-none" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="mt-4 block text-sm font-bold">Contraseña
          <input className="mt-2 h-12 w-full rounded-md border border-zinc-200 px-4 outline-none" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="mt-6 w-full rounded-md bg-zinc-950 px-5 py-3 font-black text-white">Entrar</button>
        <p className="mt-4 text-center text-sm font-semibold text-zinc-500">¿No tienes cuenta? <Link className="text-emerald-600" to="/registro">Regístrate</Link></p>
      </form>
    </main>
  );
}
