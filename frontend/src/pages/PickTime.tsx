import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { get, label } from '../api';

export default function PickTime() {
  const { id, serviceId } = useParams();
  const [date, setDate] = useState('2027-01-12');
  const [selected, setSelected] = useState('');
  const { data, isPending, error } = useQuery({
    queryKey: ['slots', serviceId, date],
    queryFn: () => get<string[]>(`/businesses/${id}/slots?serviceId=${serviceId}&date=${date}`),
    enabled: date !== '',
  });

  return (
    <>
      <Link to={`/business/${id}`} className="text-[#2542d0]">← Back</Link>
      <h1 className="mt-4 text-3xl font-bold">Pick a date and time</h1>
      <input type="date" value={date}
        onChange={(e) => { setDate(e.target.value); setSelected(''); }}
        className="mt-4 h-11 w-full rounded-xl border border-gray-300 bg-white px-3" />
      <h2 className="mt-6 text-xl font-bold">Available times</h2>
      {date && isPending && <p className="mt-3">Loading…</p>}
      {error && <p className="mt-3 text-red-700">Could not load times.</p>}
      {data?.length === 0 && <p className="mt-3">No times available. Try another day.</p>}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {data?.map((s) => (
          <button key={s} onClick={() => setSelected(s)}
            className={`h-11 rounded-xl border ${selected === s ? 'border-[#2542d0] bg-[#2542d0] text-white' : 'border-gray-200 bg-white'}`}>
            {label(s)}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-gray-600">Times are in the business's local time.</p>
      {selected && (
        <Link to={`/business/${id}/time/${serviceId}/review?start=${encodeURIComponent(selected)}`}
          className="mt-4 block rounded-xl bg-[#2542d0] py-3 text-center font-bold text-white">
          Review booking
        </Link>
      )}
    </>
  );
}
