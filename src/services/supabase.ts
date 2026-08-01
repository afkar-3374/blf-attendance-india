import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_CONFIG_KEY = 'blf_supabase_config_credentials';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getSavedSupabaseConfig(): SupabaseConfig {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }

  const saved = localStorage.getItem(SUPABASE_CONFIG_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // Fallback
    }
  }

  // Default fallback from user project
  return {
    url: 'https://eoeysxuxqtsjfumswsqc.supabase.co',
    anonKey: 'sb_publishable_S_adwm0d87yVms8yy0oPRg_qOnAI'
  };
}

export function saveSupabaseConfig(url: string, anonKey: string) {
  const trimmedUrl = url.trim();
  const trimmedKey = anonKey.trim();
  if (trimmedUrl && trimmedKey) {
    localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url: trimmedUrl, anonKey: trimmedKey }));
  } else {
    localStorage.removeItem(SUPABASE_CONFIG_KEY);
  }
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const config = getSavedSupabaseConfig();
  if (!config.url || !config.anonKey) {
    return null;
  }

  if (!cachedClient) {
    try {
      cachedClient = createClient(config.url, config.anonKey, {
        auth: { persistSession: false },
        global: {
          headers: {
            apikey: config.anonKey,
            Authorization: `Bearer ${config.anonKey}`
          }
        }
      });
    } catch (e) {
      console.error('Failed to initialize Supabase client:', e);
      return null;
    }
  }

  return cachedClient;
}

export function isSupabaseConnected(): boolean {
  const config = getSavedSupabaseConfig();
  return Boolean(config.url && config.anonKey);
}
