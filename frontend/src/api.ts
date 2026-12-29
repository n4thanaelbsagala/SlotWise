export type Service = { id: string; name: string; durationMin: number; priceCents: number };
export type BusinessInfo = {
  id: string; name: string; category: string; address: string;
  description: string | null; services: Service[];
};

export async function get<T>(path: string): Promise<T> {
  const res = await fetch('/api' + path);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function post(path: string, body: unknown) {
  const res = await fetch('/api' + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(String(data.message)), { status: res.status });
  return data;
}

// Slots arrive in the business's local time, e.g. 2027-01-12T14:00:00.000-05:00
export function label(slot: string) {
  const hour = Number(slot.slice(11, 13));
  return `${hour % 12 || 12}:${slot.slice(14, 16)} ${hour < 12 ? 'AM' : 'PM'}`;
}
