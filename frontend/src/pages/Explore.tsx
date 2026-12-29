import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { get, type BusinessInfo } from '../api';

export default function Explore() {
  const { data, isPending, error } = useQuery({
    queryKey: ['businesses'],
    queryFn: () => get<BusinessInfo[]>('/businesses'),
  });

  return (
    <>
      <h1 className="text-4xl font-bold">Good things are close by.</h1>
      <p className="mt-2 text-gray-600">Find and book appointments near you.</p>
      {isPending && <p className="mt-6">Loading…</p>}
      {error && <p className="mt-6 text-red-700">Could not load businesses.</p>}
      {data?.map((b) => (
        <Link key={b.id} to={`/business/${b.id}`} className="mt-4 block rounded-2xl border border-gray-200 bg-white p-4">
          <h2 className="text-lg font-bold">{b.name}</h2>
          <p className="text-sm text-gray-600">{b.category} · {b.address}</p>
        </Link>
      ))}
    </>
  );
}
