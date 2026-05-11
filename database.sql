-- ─────────────────────────────────────────────
--  EyeCare DB – Schéma complet
-- ─────────────────────────────────────────────

CREATE DATABASE IF NOT EXISTS eyecare_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eyecare_db;

-- Utilisateurs (médecins + patients)
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20)  NOT NULL UNIQUE,
  role        ENUM('doctor','patient') NOT NULL DEFAULT 'patient',
  password    VARCHAR(255) NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Profils patients (infos médicales)
CREATE TABLE IF NOT EXISTS patients (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  medecin_id  INT NULL,
  pathology   VARCHAR(255),
  age         INT,
  blood_type  VARCHAR(5),
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (medecin_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Rendez-vous
CREATE TABLE IF NOT EXISTS appointments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  patient_id  INT NOT NULL,
  date        DATETIME NOT NULL,
  notes       TEXT,
  status      ENUM('pending','confirmed','cancelled','done') DEFAULT 'pending',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Symptômes déclarés par les patients
CREATE TABLE IF NOT EXISTS symptoms (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  patient_id  INT NOT NULL,
  answers     JSON,
  alert_level TINYINT DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Alertes générées automatiquement
CREATE TABLE IF NOT EXISTS alerts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  patient_id  INT NOT NULL,
  level       TINYINT NOT NULL,
  message     VARCHAR(255),
  is_read     TINYINT DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Résultats de dépistage (test acuité visuelle)
CREATE TABLE IF NOT EXISTS screenings (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  patient_id  INT NOT NULL,
  score       TINYINT NOT NULL,
  total       TINYINT NOT NULL,
  result      VARCHAR(50) NOT NULL,
  details     JSON,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────
--  Données de test
-- ─────────────────────────────────────────────

-- Médecin (mot de passe: doctor123)
INSERT INTO users (name, phone, role, password) VALUES
('Dr. Aminata Diallo', '+22507123456', 'doctor',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu2');

-- Patients (mot de passe: patient123)
INSERT INTO users (name, phone, role, password) VALUES
('Kofi Mensah',     '+22505987654', 'patient',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Amara Koné',      '+22507111111', 'patient',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Fatou Bah',       '+22507222222', 'patient',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Profils patients (liés au médecin id=1)
INSERT INTO patients (user_id, medecin_id, pathology, age, blood_type) VALUES
(2, 1, 'Myopie',    34, 'A+'),
(3, 1, 'Myopie',    45, 'O+'),
(4, 1, 'Glaucome',  62, 'B+');

-- Rendez-vous
INSERT INTO appointments (patient_id, date, notes, status) VALUES
(1, '2026-04-25 09:30:00', 'Contrôle annuel',  'confirmed'),
(1, '2026-05-10 14:00:00', 'Dépistage visuel', 'pending'),
(2, '2026-04-26 10:00:00', 'Suivi glaucome',   'confirmed');

-- Dépistages
INSERT INTO screenings (patient_id, score, total, result, details) VALUES
(1, 4, 5, 'Normal',            '{"answers":[true,true,true,true,false]}'),
(2, 3, 5, 'Suivi recommandé',  '{"answers":[true,true,true,false,false]}'),
(3, 1, 5, 'Consultation urgente','{"answers":[true,false,false,false,false]}');
