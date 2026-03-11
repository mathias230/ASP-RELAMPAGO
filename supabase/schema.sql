-- RELÁMPAGO ASP - Supabase Schema

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Tables
CREATE TABLE public.tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL,
    format TEXT NOT NULL, -- e.g., 'Grupos + Eliminatorias', 'Eliminación Directa', 'Liguilla'
    num_teams INTEGER NOT NULL,
    description TEXT,
    logo_url TEXT,
    status TEXT DEFAULT 'Activo' -- 'Activo', 'Finalizado', 'Próximo'
);

CREATE TABLE public.teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL,
    logo_url TEXT
);

-- Join table for teams in a tournament
CREATE TABLE public.tournament_teams (
    tournament_id UUID REFERENCES public.tournaments(id) ON DELETE CASCADE,
    team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
    PRIMARY KEY (tournament_id, team_id)
);

CREATE TABLE public.players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL,
    avatar_url TEXT,
    team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
    goals INTEGER DEFAULT 0,
    assists INTEGER DEFAULT 0,
    matches_played INTEGER DEFAULT 0
);

CREATE TABLE public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    tournament_id UUID REFERENCES public.tournaments(id) ON DELETE CASCADE NOT NULL,
    team_a_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
    team_b_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
    score_a INTEGER DEFAULT 0,
    score_b INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Programado', -- 'Programado', 'En Vivo', 'Finalizado'
    scheduled_time TIMESTAMP WITH TIME ZONE,
    stage TEXT, -- e.g., 'Fase de Grupos', 'Cuartos de Final', 'Final'
    matchday INTEGER DEFAULT 1, -- Jornada
    match_index INTEGER, -- Order within matchday
    phase TEXT DEFAULT 'Fase 1' -- Higher level grouping
);

-- 2. Turn on Row Level Security (RLS)
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS Policies
-- Everyone can read (SELECT)
CREATE POLICY "Public profiles are viewable by everyone." ON public.tournaments FOR SELECT USING (true);
CREATE POLICY "Public profiles are viewable by everyone." ON public.teams FOR SELECT USING (true);
CREATE POLICY "Public profiles are viewable by everyone." ON public.tournament_teams FOR SELECT USING (true);
CREATE POLICY "Public profiles are viewable by everyone." ON public.players FOR SELECT USING (true);
CREATE POLICY "Public profiles are viewable by everyone." ON public.matches FOR SELECT USING (true);

-- Only authenticated users (The Admin) can Insert/Update/Delete
-- Because ONLY the admin will have an account.
CREATE POLICY "Only authenticated users can insert" ON public.tournaments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can update" ON public.tournaments FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can delete" ON public.tournaments FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Only authenticated users can insert" ON public.teams FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can update" ON public.teams FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can delete" ON public.teams FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Only authenticated users can insert" ON public.tournament_teams FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can update" ON public.tournament_teams FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can delete" ON public.tournament_teams FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Only authenticated users can insert" ON public.players FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can update" ON public.players FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can delete" ON public.players FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Only authenticated users can insert" ON public.matches FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can update" ON public.matches FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Only authenticated users can delete" ON public.matches FOR DELETE USING (auth.role() = 'authenticated');

-- 4. Enable Realtime for specific tables (matches, tournaments)
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.tournaments;
