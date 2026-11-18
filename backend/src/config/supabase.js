import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Service role key hanya di backend, tidak pernah dikirim ke frontend (SECURITY A02)
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
