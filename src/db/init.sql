-- ============================================================================
-- INIT.SQL – VERSION PROFILES (COMPLET)
-- PostgreSQL
-- ============================================================================

-- =============================
-- CLEAN DATABASE
-- =============================

DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS ressources CASCADE;
DROP TABLE IF EXISTS session_student CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS prof_subjects CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS user_infos CASCADE;
DROP TABLE IF EXISTS levels CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS prof_validations CASCADE;
DROP TABLE IF EXISTS disponibilities CASCADE;

DROP TYPE IF EXISTS class_level CASCADE;
DROP TYPE IF EXISTS profile_role CASCADE;
DROP TYPE IF EXISTS status_session CASCADE;
DROP TYPE IF EXISTS validation_status CASCADE;

-- =============================
-- ENUMS
-- =============================

CREATE TYPE validation_status AS ENUM (
    'BROUILLON',
    'EN_ATTENTE_DE_VALIDATION',
    'DOCUMENTS_MANQUANTS',
    'VALIDE',
    'REJETE'
);

CREATE TYPE profile_role AS ENUM (
  'PARENT',
  'PROFESSOR',
  'STUDENT',
  'ADMIN'
);

CREATE TYPE status_session AS ENUM (
  'ATTENTE',
  'VALIDEE',
  'REJETEE',
  'ATTENTE_DE_PAIEMENT',
  'TERMINEE'
);

-- =============================
-- USERS
-- =============================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL
      CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    password VARCHAR(255) NOT NULL,
    firstname VARCHAR(100),
    lastname VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_infos (
    user_id INT PRIMARY KEY,
    city VARCHAR(100),
    address VARCHAR(255),
    code VARCHAR(20),
    tel VARCHAR(30),
    parental_pin SMALLINT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =============================
-- LEVELS
-- =============================

CREATE TABLE levels (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);


-- =============================
-- PROFILES
-- =============================

CREATE TABLE profiles (
    id SERIAL PRIMARY KEY,
    owner_id INT NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    role profile_role NOT NULL,
    level_id INT,
    description TEXT,
    click_rate INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    profile_pic TEXT,
    is_certified BOOLEAN DEFAULT FALSE,
    teaching_city VARCHAR(100),
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (level_id) REFERENCES levels(id)
);

-- =============================
-- SUBJECTS
-- =============================

CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- =============================
-- PROF_SUBJECTS
-- =============================

CREATE TABLE prof_subjects (
    prof_id INT NOT NULL,
    subject_id INT NOT NULL,
    level_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (prof_id, subject_id, level_id),
    FOREIGN KEY (prof_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (level_id) REFERENCES levels(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

-- =============================
-- SESSIONS
-- =============================

CREATE TABLE sessions (
    id SERIAL PRIMARY KEY,
    prof_id INT NOT NULL,
    parent_id INT NOT NULL,
    subject_id INT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    visio BOOLEAN DEFAULT FALSE,
    price DECIMAL(10,2) NOT NULL,
    status status_session DEFAULT 'ATTENTE',
    prof_confirmed BOOLEAN DEFAULT FALSE,
    parent_confirmed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prof_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

-- =============================
-- PROF_VALIDATION
-- =============================
CREATE TABLE prof_validations (
    id SERIAL PRIMARY KEY,
    profile_id INT NOT NULL UNIQUE, -- Lien direct vers le profil
    status validation_status NOT NULL DEFAULT 'BROUILLON',
    step INT NOT NULL DEFAULT 1,
    -- Documents
    identity_card_url VARCHAR(255),
    diploma_url VARCHAR(255),
    
    -- Drapeaux de vérification admin
    id_is_valid BOOLEAN DEFAULT FALSE,
    diploma_is_valid BOOLEAN DEFAULT FALSE,
    
    -- Feedback
    admin_comment TEXT,
    last_modified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

-- =============================
-- SESSION_STUDENT
-- =============================

CREATE TABLE session_student (
    student_id INT NOT NULL,
    session_id INT NOT NULL,
    notes TEXT,
    PRIMARY KEY (student_id, session_id),
    FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- =============================
-- RESSOURCES
-- =============================

CREATE TABLE ressources (
    id SERIAL PRIMARY KEY,
    session_id INT NOT NULL,
    file_url TEXT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    description TEXT,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- =============================
-- REVIEWS
-- =============================

CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    prof_id INT NOT NULL,
    parent_id INT NOT NULL,
    title VARCHAR(255),
    description TEXT,
    rate INT CHECK (rate BETWEEN 0 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prof_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES profiles(id) ON DELETE CASCADE
);

-- =============================
-- CONVERSATIONS / MESSAGES
-- =============================

CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    prof_id INT NOT NULL,
    parent_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prof_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE
);

-- =============================
-- CALENDAR
-- =============================

CREATE TABLE disponibilities (
    id SERIAL PRIMARY KEY,
    prof_id INT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_recurring BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prof_id) REFERENCES profiles(id) ON DELETE CASCADE
);


-- =============================
-- SEED
-- =============================

-- USERS
INSERT INTO users (firstname, lastname, email, password) VALUES
('Admin','Root','admin@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm'),
('Paul','Martin','prof1@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm'),
('Claire','Durand','prof2@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm'),
('Julie','Dupont','parent1@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm'),
('Thomas','Bernard','parent2@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm');

-- USER_INFOS
INSERT INTO user_infos (user_id, city, address, code, tel, parental_pin) VALUES
(1,'Paris','1 Rue Admin','75000','0600000000', NULL),
(2,'Lyon','10 Rue des Profs','69000','0600000001', NULL),
(3,'Marseille','20 Avenue Savoirs','13000','0600000002', NULL),
(4,'Paris','25 Rue des Parents','75000','0600000003', 1234),
(5,'Lille','8 Rue des Enfants','59000','0600000004', 1234);

-- SUBJECTS
INSERT INTO levels (name) VALUES
('Maternelle'),('Primaire'),('6e'),('5e'),('4e'),('3e'),('Seconde'),('Première'),('Terminale');

-- PROFILES
INSERT INTO profiles (owner_id, firstname, role, level_id, is_certified, description, teaching_city) VALUES
(1,'Admin','ADMIN',NULL, TRUE, 'Admin', NULL),
(2,'Paul','PROFESSOR',NULL, TRUE, 'Bonjour, je suis Paul, professeur de mathématiques et de physique. J\'enseigne depuis 5 ans et j\'ai aidé de nombreux élèves à améliorer leurs résultats.', 'Lyon'),
(3,'Claire','PROFESSOR',NULL, TRUE, 'Bonjour, je suis Claire, professeur de français et d\'histoire. J\'enseigne depuis 5 ans et j\'ai aidé de nombreux élèves à améliorer leurs résultats.', 'Marseille'),
(4,'Julie','PARENT',NULL, TRUE, 'Parent 1', NULL),
(5,'Thomas','PARENT',NULL, TRUE, 'Parent 2', NULL),
(4,'Lucas','STUDENT',1, TRUE, NULL, NULL),
(4,'Emma','STUDENT',1, TRUE, NULL, NULL),
(5,'Noah','STUDENT',2, TRUE, NULL, NULL),
(5,'Léa','STUDENT',4, TRUE, NULL, NULL);

-- VALIDATIONS
INSERT INTO prof_validations (profile_id, status, step, id_is_valid, diploma_is_valid, admin_comment, last_modified_at) VALUES
(2, 'BROUILLON', 1, FALSE, FALSE, 'En attente', NOW()),
(3, 'BROUILLON', 1, FALSE, FALSE, 'En attente', NOW());

-- SUBJECTS
INSERT INTO subjects (name) VALUES
('Mathématiques'),('Français'),('Physique'),('Chimie'),('Anglais'),('Histoire');

-- PROF_SUBJECTS
INSERT INTO prof_subjects (prof_id, subject_id, level_id, price) VALUES
(2,1,1,30),(2,2,1,25),(2,3,3,35),
(3,5,4,28),(3,6,3,32);

-- SESSIONS
INSERT INTO sessions (prof_id, parent_id, subject_id, start_time, end_time, visio, price, status) VALUES
(2,4,1,NOW()+INTERVAL '1 day',NOW()+INTERVAL '1 day 1 hour',true,30, 'VALIDEE'),
(2,4,2,NOW()+INTERVAL '2 days',NOW()+INTERVAL '2 days 1 hour',false,25, 'VALIDEE'),
(3,5,5,NOW()+INTERVAL '3 days',NOW()+INTERVAL '3 days 1 hour',true,28, 'VALIDEE'),
(3,5,6,NOW()+INTERVAL '4 days',NOW()+INTERVAL '4 days 1 hour',false,32, 'VALIDEE'),
(2,4,1,NOW()-INTERVAL '1 day',NOW()-INTERVAL '1 day 1 hour',true,30, 'VALIDEE');


-- SESSION_STUDENT
INSERT INTO session_student (student_id, session_id, notes) VALUES
(6,1,'Très bon élève'),
(7,2,'En progrès'),
(8,3,'Motivé'),
(9,4,'Excellent'),
(6,5,NULL);

-- RESSOURCES
INSERT INTO ressources (session_id, file_url, file_name, description) VALUES
(1,'https://example.com/maths_cm1.pdf','maths_cm1.pdf','Exercices Maths CM1'),
(2,'https://example.com/francais_ce2.pdf','francais_ce2.pdf','Lecture CE2'),
(3,'https://example.com/anglais_cm2.pdf','anglais_cm2.pdf','Vocabulaire Anglais'),
(4,'https://example.com/histoire_6e.pdf','histoire_6e.pdf','Fiches Histoire');

-- REVIEWS
INSERT INTO reviews (prof_id, parent_id, title, description, rate) VALUES
(2,4,'Super prof','Très pédagogue avec mon fils',5),
(2,4,'Bon suivi','Cours clairs et efficaces',4),
(3,5,'Excellente prof','Ma fille adore',5),
(3,5,'Très professionnelle','Contenu de qualité',5);

-- CONVERSATIONS
INSERT INTO conversations (prof_id, parent_id) VALUES
(2,4),(3,4),(3,5);

-- MESSAGES
INSERT INTO messages (conversation_id, sender_id, content, is_read) VALUES
(1,4,'Bonjour.',true),
(1,2,'Oui.',true),
(2,3,'Emma progresse beaucoup.',true),
(2,4,'Merci beaucoup !',true),
(3,5,'Noah sera absent.',true),
(3,3,'Merci pour l’info.',false);

-- DISPONIBILITIES
INSERT INTO disponibilities (prof_id, start_time, end_time, is_recurring) VALUES
(2, NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 2 hours', false),
(2, NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 4 hours', true),
(3, NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 3 hours', true),
(3, NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days 2 hours', false); 