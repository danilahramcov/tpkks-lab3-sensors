export type SensorKind = 'temperature' | 'humidity';
export interface Reading { id: string; timestamp: string; time: string; value: number }
export const WINDOW_SIZE = 12;
export const UPDATE_INTERVAL_MS = 10_000;
export const SENSOR_CONFIG = {
  temperature: { title: 'Температура', sensor: 'Температурний давач', route: '/sensors', unit: '°C', apiUnit: 'C', color: '#ea580c', description: 'Показники температури, отримані від серверного API.' },
  humidity: { title: 'Вологість', sensor: 'Давач вологості', route: '/humidity-sensors', unit: '%', apiUnit: '%', color: '#0284c7', description: 'Показники другого типу давача з окремого серверного сховища.' },
};
export function apiBaseUrl(input: string | undefined): string {
  if (!input?.trim()) throw new Error('Не налаштовано NEXT_PUBLIC_API_URL. Додайте адресу API та перебудуйте клієнт.');
  const url = new URL(input.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error('Некоректна адреса NEXT_PUBLIC_API_URL');
  return url.href.replace(/\/$/, '');
}
export function formatReadings(payload: unknown, kind: SensorKind): Reading[] {
  if (!Array.isArray(payload)) throw new Error('API має повертати масив показників');
  const result: Reading[] = payload.map((row: unknown) => {
    if (!row || typeof row !== 'object') throw new Error('Некоректний запис API');
    const r = row as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id || typeof r.value !== 'number' || !Number.isFinite(r.value) || typeof r.timestamp !== 'string' || !Number.isFinite(Date.parse(r.timestamp)) || r.unit !== SENSOR_CONFIG[kind].apiUnit) throw new Error('Некоректний формат показника API');
    if (kind === 'humidity' && (r.value < 0 || r.value > 100)) throw new Error('Вологість має бути у межах 0–100%');
    return { id: r.id, timestamp: r.timestamp, time: new Date(r.timestamp).toLocaleTimeString('uk-UA', {timeZone:'Europe/Kyiv', hour:'2-digit', minute:'2-digit', second:'2-digit',hour12:false}), value: r.value };
  });
  if (new Set(result.map(r => r.id)).size !== result.length) throw new Error('API повернуло повторені UUID');
  return result.sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp)).slice(-WINDOW_SIZE);
}
export async function fetchReadings(base: string | undefined, kind: SensorKind, signal?: AbortSignal): Promise<Reading[]> {
  const response = await fetch(`${apiBaseUrl(base)}${SENSOR_CONFIG[kind].route}`, { signal, cache:'no-store' });
  if (!response.ok) throw new Error(`API повернуло HTTP ${response.status}`);
  return formatReadings(await response.json(), kind);
}
export function statistics(readings: Reading[]) {
  if (!readings.length) return null;
  const values=readings.map(r=>r.value);
  return {current:values.at(-1)!,min:Math.min(...values),max:Math.max(...values)};
}
