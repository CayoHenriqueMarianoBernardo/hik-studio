-- Defesa em profundidade para bancos Supabase.
-- O Supabase publica o schema "public" numa API REST (PostgREST) acessível com a chave "anon".
-- Este app nunca usa essa API (fala com o Postgres direto via Prisma, como dono das tabelas,
-- e o dono ignora RLS), então ligamos RLS sem nenhuma policy: pela API, nenhuma linha aparece.
-- Em outros Postgres (Neon, local) o papel "anon" não existe e nada muda.
DO $$
DECLARE t record;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
      EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t.tablename);
    END LOOP;
  END IF;
END $$;
