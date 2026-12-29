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
