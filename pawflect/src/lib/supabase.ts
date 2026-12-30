import { createClient, SupabaseClient } from '@supabase/supabase-js';

const RUNTIME_URL_KEY = 'pawflect_supabase_url';
const RUNTIME_KEY_KEY = 'pawflect_supabase_anon_key';

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (envUrl && envKey && !envUrl.includes('your-project-id')) {
    return { url: envUrl, anonKey: envKey };
  }

  const storedUrl = localStorage.getItem(RUNTIME_URL_KEY) || '';
  const storedKey = localStorage.getItem(RUNTIME_KEY_KEY) || '';
  return { url: storedUrl, anonKey: storedKey };
}

export function saveRuntimeSupabaseConfig(url: string, anonKey: string): void {
  localStorage.setItem(RUNTIME_URL_KEY, url.trim());
  localStorage.setItem(RUNTIME_KEY_KEY, anonKey.trim());
  cachedClient = null;
}

export function clearRuntimeSupabaseConfig(): void {
  localStorage.removeItem(RUNTIME_URL_KEY);
  localStorage.removeItem(RUNTIME_KEY_KEY);
  cachedClient = null;
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return Boolean(url && anonKey && url.startsWith('http'));
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    const { url, anonKey } = getSupabaseConfig();
    cachedClient = createClient(url, anonKey);
  }
  return cachedClient;
}
