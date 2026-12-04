import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { z } from "zod";

// Browser storage is untrusted, local demo data, never an authorization boundary.
export function readDemoValue<T>(key: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function useLocalDemoState<T>(key: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(readDemoValue(key, schema, fallback));
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key === key || event.key === null) {
        setValue(readDemoValue(key, schema, fallback));
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, schema, fallback]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      toast.error("Penyimpanan lokal tidak tersedia. Perubahan hanya berlaku sampai halaman dimuat ulang.", { id: "demo-storage" });
    }
  }, [key, ready, value]);
  return [value, setValue, ready] as const;
}