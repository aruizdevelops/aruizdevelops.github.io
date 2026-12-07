import { createClient } from '@supabase/supabase-js';
import { AUTH_STORAGE_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config/supabase';

let browserClient;

export function getSupabase() {
  if (typeof window === 'undefined') {
    throw new Error('Supabase is only used in the browser');
  }
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storage: window.sessionStorage,
        storageKey: AUTH_STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return browserClient;
}

export function clearAuthStorage() {
  const keys = [];
  for (let index = 0; index < window.sessionStorage.length; index += 1) {
    const key = window.sessionStorage.key(index);
    if (key === AUTH_STORAGE_KEY || (key && key.startsWith(`${AUTH_STORAGE_KEY}-`))) {
      keys.push(key);
    }
  }
  keys.forEach((key) => window.sessionStorage.removeItem(key));
}

export async function signOutLocal(client) {
  try {
    await client.auth.signOut({ scope: 'local' });
  } catch {
    // Local storage is cleared below either way.
  }
  clearAuthStorage();
}
