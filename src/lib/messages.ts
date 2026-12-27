export type MsgStatus = "novo" | "u obradi" | "riješeno" | "odbijeno";
export type MapMessage = { id: string; type: string; message: string; senderName: string; lat: number; lng: number; zoom: number; status: MsgStatus; createdAt: string };
export function load<T>(key: string, empty: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? empty; } catch { return empty; }
}
export function save(key: string, value: unknown): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
