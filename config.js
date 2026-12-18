// ============================================================
// Barbearia Vencedor — configuração do banco (Supabase)
// ------------------------------------------------------------
// SUPABASE_URL: endereço do projeto "barbearia-vencedor".
// SUPABASE_ANON_KEY: cole aqui a chave pública (anon/publishable)
// do projeto. Onde pegar: painel do Supabase → Project Settings
// → API → "anon public" (ou "Publishable key").
// A chave pública pode ficar visível no site: quem protege os
// dados é o RLS do banco (cliente sem login só agenda e lê o
// que é público; só o dono logado vê agenda e clientes).
// NUNCA cole aqui a chave "service_role"/secreta.
// ============================================================
window.BARBEARIA_CONFIG = {
  SUPABASE_URL: "https://dhcaleiztwmdelqmvago.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_e8PvjLqxvnkaENwRViIFOA_-AyicNau" // chave pública (publishable) do projeto, colada em 18/12/2026
};
