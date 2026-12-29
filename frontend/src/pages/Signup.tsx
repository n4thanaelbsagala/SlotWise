import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { post } from '../api';

export default function Signup() {
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';
  const [role, setRole] = useState<'CUSTOMER' | 'OWNER'>('CUSTOMER');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    try {
      await post('/auth/signup', { ...form, role });
      const { accessToken } = await post('/auth/login', { email: form.email, password: form.password });
      localStorage.setItem('token', accessToken);
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const input = 'mt-3 h-11 w-full rounded-xl border border-gray-300 bg-white px-3';
  const choice = (value: 'CUSTOMER' | 'OWNER', text: string) => (
    <button type="button" onClick={() => setRole(value)} aria-pressed={role === value}
      className={`mt-3 w-full rounded-xl border p-4 text-left font-bold ${role === value ? 'border-[#2542d0] bg-blue-50' : 'border-gray-200 bg-white'}`}>
      {text}
    </button>
  );

  return (
    <form onSubmit={submit}>
      <h1 className="text-3xl font-bold">What brings you here?</h1>
      {choice('CUSTOMER', 'I want to book appointments')}
      {choice('OWNER', 'I run a business')}
      <input required placeholder="Name" value={form.name} className={input}
        onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input type="email" required placeholder="Email" value={form.email} className={input}
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input type="password" required minLength={8} maxLength={72} placeholder="Password (8+ characters)"
        value={form.password} className={input}
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      {error && <p className="mt-3 text-red-700">{error}</p>}
      <button className="mt-4 h-12 w-full rounded-xl bg-[#2542d0] font-bold text-white">Create account</button>
    </form>
  );
}
