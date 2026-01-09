import { createClient } from '@supabase/supabase-js';

const getEnvVar = (key: string): string | undefined => {
  if (typeof window !== 'undefined' && (window as any).ENV_CONFIG) {
    return (window as any).ENV_CONFIG[key];
  }
  return import.meta.env[key];
};

const supabaseUrl = getEnvVar('VITE_SUPABASE_URL');
const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY');

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Les variables d\'environnement Supabase sont manquantes');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  }
});

export type UserRole = 'super_admin' | 'admin' | 'gestionnaire';

export interface Profile {
  id: string;
  company_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_company_owner: boolean;
  telephone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  companies?: {
    nom_entreprise: string;
    slug: string;
  };
}
