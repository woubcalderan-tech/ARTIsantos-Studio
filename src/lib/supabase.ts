import { createClient } from '@supabase/supabase-js'
import { studioEnvironment } from './supabase-environment'

const config = studioEnvironment.supabase

export const supabase = config && createClient(config.url, config.key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})
