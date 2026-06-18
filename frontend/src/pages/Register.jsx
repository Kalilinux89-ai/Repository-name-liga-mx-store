import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', correo: '', password: '', telefono: '', direccion: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 lg:px-8">
      <form onSubmit={submit} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-black">Crear cuenta</h1>
        {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
        {[
          ['nombre', 'Nombre completo'],
          ['correo', 'Correo'],
          ['telefono', 'Teléfono'],
          ['direccion', 'Dirección'],
        ].map(([key, label]) => (
          <label key={key} className="mt-4 block text-sm font-bold">{label}
            <input className="mt-2 h-12 w-full rounded-md border border-zinc-200 px-4 outline-none" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <label className="mt-4 block text-sm font-bold">Contraseña
          <input className="mt-2 h-12 w-full rounded-md border border-zinc-200 px-4 outline-none" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="mt-6 w-full rounded-md bg-zinc-950 px-5 py-3 font-black text-white">Registrarme</button>
        <p className="mt-4 text-center text-sm font-semibold text-zinc-500">¿Ya tienes cuenta? <Link className="text-emerald-600" to="/login">Inicia sesión</Link></p>
      </form>
    </main>
  );
}
