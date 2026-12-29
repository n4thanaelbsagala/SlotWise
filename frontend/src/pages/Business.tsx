import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { get, type BusinessInfo } from '../api';

export default function Business() {
  const { id } = useParams();
  const [selected, setSelected] = useState('');
  const { data, isPending, error } = useQuery({
    queryKey: ['business', id],
    queryFn: () => get<BusinessInfo>(`/businesses/${id}`),
  });

  if (isPending) return <p>Loading…</p>;
  if (error) return <p className="text-red-700">Could not load this business.</p>;

  return (
    <>
      <Link to="/" className="text-[#2542d0]">← Back</Link>
      <h1 className="mt-4 text-3xl font-bold">{data.name}</h1>
      <p className="text-sm text-gray-600">{data.address}</p>
      <h2 className="mt-6 text-xl font-bold">Choose a service</h2>
      {data.services.map((s) => (
        <button key={s.id} onClick={() => setSelected(s.id)}
          className={`mt-3 flex w-full justify-between rounded-xl border p-4 text-left ${selected === s.id ? 'border-[#2542d0] bg-blue-50' : 'border-gray-200 bg-white'}`}>
          <span><b>{s.name}</b><br />{s.durationMin} min</span>
          <b>${(s.priceCents / 100).toFixed(2)}</b>
        </button>
      ))}
    </>
  );
}
