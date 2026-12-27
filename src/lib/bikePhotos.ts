import { useEffect, useSyncExternalStore } from "react";
import { bikeImage } from "./bikeImages";
import { db } from "./supabase";

let photos: Record<string, string> = {};
let loaded = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

async function load() {
  const { data, error } = await db.from("bike_photos").select("bike_name, url");
  if (error) { loaded = false; return; }
  photos = Object.fromEntries(data.map((p) => [p.bike_name, p.url]));
  listeners.forEach((l) => l());
}

export function useBikePhoto() {
  const current = useSyncExternalStore(subscribe, () => photos);
  useEffect(() => {
    if (!loaded) { loaded = true; void load(); }
  }, []);
  return (name: string) => current[name.trim()] ?? bikeImage(name);
}

export async function uploadBikePhoto(bikeName: string, file: File): Promise<string | null> {
  const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  const upload = await db.storage.from("bikes").upload(path, file, { contentType: file.type });
  if (upload.error) return upload.error.message;
  const url = db.storage.from("bikes").getPublicUrl(path).data.publicUrl;
  const { error } = await db.from("bike_photos").upsert({ bike_name: bikeName.trim(), url });
  if (error) return error.message;
  await load();
  return null;
}
