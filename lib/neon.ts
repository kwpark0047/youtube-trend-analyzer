import { createClient } from '@neon/neon-js/supabase';

const url = process.env.NEXT_PUBLIC_NEON_URL;

export const neonClient = url ? createClient(url, {
  auth: {
    allowAnonymous: false,
    ...(typeof window !== 'undefined' && { url: new URL('/api/auth', window.location.origin).href }),
  },
}) : null;

export interface UserSettings {
  youtube_api_key: string;
  default_region: string;
  fetch_count: number;
}
