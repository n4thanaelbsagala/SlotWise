import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { get, label, post, type BusinessInfo } from '../api';

export default function Review() {
  const { id, serviceId } = useParams();
  const start = useSearchParams()[0].get('start') ?? '';
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({
    queryKey: ['business', id],
    queryFn: () => get<BusinessInfo>(`/businesses/${id}`),
  });
  const service = data?.services.find((s) => s.id === serviceId);

  async function confirm() {
    setBusy(true);
    try {
      await post('/bookings', { serviceId, startsAt: start });
      await queryClient.invalidateQueries({ queryKey: ['slots'] });
      setDone(true);
    } catch (err) {
      const e = err as Error & { status?: number };
      if (e.status === 401) {
        navigate('/login', { state: { from: location.pathname + location.search } });
      } else {
        setMessage(e.message);
      }
    }
    setBusy(false);
  }

  if (!data || !service) return <p>Loading…</p>;

  return (
    <>
      <h1 className="text-3xl font-bold">{done ? 'You’re all set.' : 'Review your booking'}</h1>
      <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-4">
        <b>{data.name}</b>
        <p>{service.name} · {service.durationMin} min</p>
        <p>{start.slice(0, 10)} at {label(start)}</p>
        <p>{data.address}</p>
        <b>${(service.priceCents / 100).toFixed(2)}</b>
      </div>
      {message && <p className="mt-3 text-red-700">{message}</p>}
      {done ? (
        <Link to="/" className="mt-4 block text-center text-[#2542d0]">Back to explore</Link>
      ) : (
        <>
          <button onClick={confirm} disabled={busy}
            className="mt-4 h-12 w-full rounded-xl bg-[#2542d0] font-bold text-white disabled:opacity-50">
            Confirm booking
          </button>
          <Link to={`/business/${id}/time/${serviceId}`} className="mt-4 block text-center text-[#2542d0]">
            Change time
          </Link>
        </>
      )}
    </>
  );
}
