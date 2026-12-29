import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { post } from '../api';

export default function Login() {
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    try {
      const { accessToken } = await post('/auth/login', { email, password });
      localStorage.setItem('token', accessToken);
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const input = 'mt-3 h-11 w-full rounded-xl border border-gray-300 bg-white px-3';
  return (
    <form onSubmit={submit}>
      <h1 className="text-3xl font-bold">Log in</h1>
      <input type="email" required placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} className={input} />
      <input type="password" required placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} className={input} />
      {error && <p className="mt-3 text-red-700">{error}</p>}
      <button className="mt-4 h-12 w-full rounded-xl bg-[#2542d0] font-bold text-white">Log in</button>
    </form>
  );
}
