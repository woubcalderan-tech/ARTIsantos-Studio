import { createClient, type SupabaseClientOptions } from '@supabase/supabase-js'
import { studioEnvironment } from './supabase-environment'

const config = studioEnvironment.supabase

export function createStudioClient(options: SupabaseClientOptions<'public'>) {
  if (!config) throw new Error('The Studio data client is unconfigured.')
  return createClient(config.url, config.key, options)
}

export const supabase = config && createStudioClient({
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})
