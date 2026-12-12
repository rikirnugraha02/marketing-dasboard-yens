import { createClient } from '@supabase/supabase-js';

// Retrieve credentials from Vite env or user localStorage override
const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const localUrl = typeof window !== 'undefined' ? (localStorage.getItem('yens_supabase_url') || '').trim() : '';
const localKey = typeof window !== 'undefined' ? (localStorage.getItem('yens_supabase_key') || '').trim() : '';

export const supabaseUrl = localUrl || envUrl || '';
export const supabaseAnonKey = localKey || envKey || '';
export const supabaseConfigSource = localUrl ? 'browser' : (envUrl ? 'env' : 'none');

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true },
      realtime: { params: { eventsPerSecond: 10 } }
    })
  : null;

export const saveSupabaseConfig = (url, key) => {
  if (url && key) {
    localStorage.setItem('yens_supabase_url', url.trim());
    localStorage.setItem('yens_supabase_key', key.trim());
    window.location.reload();
  }
};

export const clearSupabaseConfig = () => {
  localStorage.removeItem('yens_supabase_url');
  localStorage.removeItem('yens_supabase_key');
  window.location.reload();
};
