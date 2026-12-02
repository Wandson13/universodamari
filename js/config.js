// ===== Configuração da loja =====
// Depois de criar o projeto no Supabase, cole aqui a "Project URL" e a chave "anon public"
// (Supabase → Project Settings → API). Essas duas informações são públicas por natureza:
// quem protege os dados são as regras de segurança (RLS) do arquivo supabase/schema.sql.
// Enquanto estiverem vazias, o site roda em MODO DEMONSTRAÇÃO (dados só no navegador).
window.UDM_CONFIG = {
  SUPABASE_URL: "https://opvkvnlsbvuzazotkajw.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_0dFYVUuIDgJG4N92_YaPwA_3ebu1-jH",
  WHATSAPP: "5599991930708",          // 55 + DDD + número
  WHATSAPP_LABEL: "(99) 99193-0708",
  FRETE: 19.9,                        // valor do frete
  FRETE_GRATIS: 199                   // frete grátis a partir deste subtotal
};
