import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';

type Booking = {
  id: string; startsAt: string; status: string; priceCents: number;
  service: { name: string }; business: { name: string; timeZone: string };
};

const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` });

export default function MyBookings() {
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState('');
  const [message, setMessage] = useState('');
  const { data, isPending, error } = useQuery({
    queryKey: ['mine'],
    retry: false,
    queryFn: async () => {
      const res = await fetch('/api/bookings/mine', { headers: auth() });
      if (!res.ok) throw new Error(String(res.status));
      return (await res.json()) as Booking[];
    },
  });

  async function cancel(id: string) {
    const res = await fetch(`/api/bookings/${id}/cancel`, { method: 'PATCH', headers: auth() });
    setMessage(res.ok ? 'Booking cancelled.' : (await res.json()).message);
    setAsking('');
    await queryClient.invalidateQueries({ queryKey: ['mine'] });
    await queryClient.invalidateQueries({ queryKey: ['slots'] });
  }

  if (error?.message === '401') return <Navigate to="/login" state={{ from: '/bookings' }} replace />;
  if (isPending) return <p>Loading…</p>;
  if (error) return <p className="text-red-700">Could not load bookings.</p>;

  const upcoming = data.filter((b) => b.status === 'CONFIRMED' && new Date(b.startsAt) > new Date());

  return (
    <>
      <h1 className="text-3xl font-bold">My bookings</h1>
      {message && <p className="mt-3">{message}</p>}
      {upcoming.length === 0 && <p className="mt-3">No upcoming bookings.</p>}
      {upcoming.map((b) => (
        <div key={b.id} className="mt-4 rounded-2xl border border-gray-200 bg-white p-4">
          <b>{b.service.name}</b>
          <p>{b.business.name}</p>
          <p>
            {new Date(b.startsAt).toLocaleString('en-US', {
              timeZone: b.business.timeZone, dateStyle: 'medium', timeStyle: 'short',
            })} · ${(b.priceCents / 100).toFixed(2)}
          </p>
          {asking === b.id ? (
            <div className="mt-3 flex gap-2">
              <button onClick={() => cancel(b.id)} className="h-11 flex-1 rounded-xl bg-red-800 text-white">Yes, cancel</button>
              <button onClick={() => setAsking('')} className="h-11 flex-1 rounded-xl border border-gray-300">Keep booking</button>
            </div>
          ) : (
            <button onClick={() => setAsking(b.id)} className="mt-3 h-11 w-full rounded-xl border border-[#2542d0] text-[#2542d0]">
              Cancel booking
            </button>
          )}
        </div>
      ))}
    </>
  );
}
