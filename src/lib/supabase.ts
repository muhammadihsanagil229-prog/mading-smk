import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedKey = '';
let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(url: string, anonKey: string): SupabaseClient | null {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();
  if (!cleanUrl || !cleanKey) return null;

  const cacheSignature = `${cleanUrl}::${cleanKey}`;
  if (cachedClient && cachedKey === cacheSignature) {
    return cachedClient;
  }

  cachedKey = cacheSignature;
  cachedClient = createClient(cleanUrl, cleanKey, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
      autoRefreshToken: false,
      persistSession: true,
    },
  });
  return cachedClient;
}
