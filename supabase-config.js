// ============================================================
//  НАСТРОЙКИ SUPABASE
// ============================================================
const SUPABASE_URL = 'https://rcjlhfjpcicrwbxusixo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_HgwEyNqSLZxmzqJ5bIVKNA_4DUGjsYw';

// Инициализация клиента
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);