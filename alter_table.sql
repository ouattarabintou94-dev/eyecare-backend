-- ─────────────────────────────────────────────────────────────────
--  MIGRATION : Ajouter medecin_id à la table patients
--  À exécuter dans phpMyAdmin sur la base eyecare_db
-- ─────────────────────────────────────────────────────────────────

USE eyecare_db;

-- Ajouter la colonne medecin_id si elle n'existe pas encore
ALTER TABLE patients
  ADD COLUMN IF NOT EXISTS medecin_id INT NULL AFTER user_id,
  ADD CONSTRAINT fk_patients_medecin
    FOREIGN KEY (medecin_id) REFERENCES users(id) ON DELETE SET NULL;

-- Relier les patients existants au médecin de test (id=1)
-- Ajuste l'id du médecin si nécessaire
UPDATE patients SET medecin_id = 1 WHERE medecin_id IS NULL;
