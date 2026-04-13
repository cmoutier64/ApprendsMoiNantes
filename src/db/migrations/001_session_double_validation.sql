-- ============================================================
-- MIGRATION: Double validation des sessions passées
-- À exécuter UNE SEULE FOIS sur votre base de données
-- ============================================================

-- 1. Ajouter les colonnes de confirmation sur sessions
ALTER TABLE sessions 
  ADD COLUMN IF NOT EXISTS prof_confirmed BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS parent_confirmed BOOLEAN DEFAULT FALSE;

-- 2. Ajouter le statut TERMINEE à l'enum
-- Note: PostgreSQL ne permet pas ADD VALUE IF NOT EXISTS dans une transaction
-- Exécuter séparément si besoin
ALTER TYPE status_session ADD VALUE 'TERMINEE';
