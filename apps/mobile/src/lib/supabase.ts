import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// These are the same public client values used by the browser app.
// They are publishable by design; database access must be protected by RLS.
// A local .env value can override them for development or a different project.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "https://qouydegifykotqouszmn.supabase.co";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_kYiOL85IdjHORP58nvXvzg_SYjaFyFX";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    })
  : null;
