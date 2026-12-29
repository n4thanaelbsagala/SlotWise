import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

type Day = { weekday: number; startMinute: number; endMinute: number };
type Business = {
  id: string; name: string; isPublished: boolean; timeZone: string;
  services: { id: string; name: string; durationMin: number; priceCents: number }[];
  availability: Day[];
  bookings: { id: string; startsAt: string; service: { name: string }; customer: { name: string } }[];
};

async function api(path: string, method = 'GET', body?: unknown) {
  const res = await fetch('/api' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(res.status === 401 ? 'Please log out and log in again.' : String(data.message));
  return data;
}

const input = 'mt-2 h-11 w-full rounded-xl border border-gray-300 bg-white px-3';
const button = 'mt-3 h-11 w-full rounded-xl bg-[#2542d0] font-bold text-white';
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const fields = (e: FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

export default function Owner() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const { data, isPending, error } = useQuery({
    queryKey: ['owner'],
    retry: false,
    queryFn: () => api('/owner/business') as Promise<{ business: Business | null }>,
  });

  async function save(path: string, method: string, body?: unknown) {
    try {
      await api(path, method, body);
      setMessage('Saved.');
      await queryClient.invalidateQueries();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  if (isPending) return <p>Loading…</p>;
  if (error) return <p className="text-red-700">{error.message}</p>;
  const b = data.business;

  if (!b) {
    return (
      <form onSubmit={(e) => {
        e.preventDefault();
        save('/businesses', 'POST', { ...fields(e), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
      }}>
        <h1 className="text-3xl font-bold">Set up your business</h1>
        <input name="name" required placeholder="Business name" className={input} />
        <input name="category" required placeholder="Category" className={input} />
        <input name="address" required placeholder="Address" className={input} />
        <button className={button}>Continue</button>
        <p className="mt-2">{message}</p>
      </form>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{b.name}</h1>
      <p>{b.isPublished ? 'Published' : 'Hidden from Explore'}</p>
      {message && <p className="mt-2 font-bold">{message}</p>}

      <h2 className="mt-6 text-xl font-bold">Upcoming bookings</h2>
      {b.bookings.length === 0 && <p>No bookings yet.</p>}
      {b.bookings.map((x) => (
        <p key={x.id} className="mt-2">
          {new Date(x.startsAt).toLocaleString('en-US', { timeZone: b.timeZone, dateStyle: 'medium', timeStyle: 'short' })}
          {' · '}{x.customer.name} · {x.service.name}
        </p>
      ))}

      <h2 className="mt-6 text-xl font-bold">Services</h2>
      {b.services.map((s) => (
        <p key={s.id} className="mt-2">{s.name} · {s.durationMin} min · ${(s.priceCents / 100).toFixed(2)}</p>
      ))}
      <form onSubmit={(e) => {
        e.preventDefault();
        const f = fields(e);
        save(`/businesses/${b.id}/services`, 'POST', {
          name: f.name, durationMin: Number(f.duration), priceCents: Math.round(Number(f.price) * 100),
        });
        e.currentTarget.reset();
      }}>
        <input name="name" required placeholder="Service name" className={input} />
        <input name="duration" type="number" required min={5} max={480} placeholder="Minutes" className={input} />
        <input name="price" type="number" required min={0} step="0.01" placeholder="Price" className={input} />
        <button className={button}>Add service</button>
      </form>

      <Hours days={b.availability} onSave={(days) => save(`/businesses/${b.id}/hours`, 'PUT', { days })} />

      {!b.isPublished && (
        <button onClick={() => save(`/businesses/${b.id}/publish`, 'PATCH')} className={button}>Publish</button>
      )}
    </>
  );
}

function Hours({ days, onSave }: { days: Day[]; onSave: (days: Day[]) => void }) {
  const [week, setWeek] = useState(() =>
    [0, 1, 2, 3, 4, 5, 6].map((weekday) => {
      const d = days.find((x) => x.weekday === weekday);
      return { weekday, open: !!d, start: toTime(d?.startMinute ?? 600), end: toTime(d?.endMinute ?? 1080) };
    }),
  );
  const change = (i: number, patch: object) => setWeek(week.map((d, j) => (i === j ? { ...d, ...patch } : d)));

  return (
    <>
      <h2 className="mt-6 text-xl font-bold">Weekly hours</h2>
      {week.map((d, i) => (
        <div key={d.weekday} className="mt-2 flex h-11 items-center gap-2">
          <label className="w-20">
            <input type="checkbox" checked={d.open} onChange={(e) => change(i, { open: e.target.checked })} />{' '}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}
          </label>
          {d.open ? (
            <>
              <input type="time" value={d.start} onChange={(e) => change(i, { start: e.target.value })} className="h-11 rounded-lg border px-2" />
              <input type="time" value={d.end} onChange={(e) => change(i, { end: e.target.value })} className="h-11 rounded-lg border px-2" />
            </>
          ) : <span>Closed</span>}
        </div>
      ))}
      <button className={button} onClick={() => onSave(week.filter((d) => d.open).map((d) => ({
        weekday: d.weekday, startMinute: toMinutes(d.start), endMinute: toMinutes(d.end),
      })))}>Save hours</button>
    </>
  );
}
