-- NETTOYAGE
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS ressources;
DROP TABLE IF EXISTS session_child;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS prof_subjects;
DROP TABLE IF EXISTS childs;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS user_infos;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS user_infos;

DROP TYPE IF EXISTS school_level;
DROP TYPE IF EXISTS user_role;

-- ENUMS
CREATE TYPE user_role AS ENUM ('PROFESSEUR', 'ADMIN', 'PARENT');
CREATE TYPE school_level AS ENUM ('PS', 'MS', 'GS', 'CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', '5e', '4e', '3e');

--==============================================================================
-- USERS 
--==============================================================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ADMIN (ID 1)
INSERT INTO users (firstname, lastname, email, password, role)
VALUES ('Admin', 'Root', 'admin@example.com', '$2b$10$Q37G7N1d/9g2Yv8g7L6n.OYw9r4y5Y7H3P4/p8K5/N0p4C5c0d5hQ', 'ADMIN');

--==============================================================================
-- USER_INFOS
--==============================================================================
CREATE TABLE user_infos (
    user_id INT PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    code VARCHAR(20),
    tel VARCHAR(30),
    profile_pic TEXT,
    CONSTRAINT fk_user_info FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ADMIN INFOS
INSERT INTO user_infos (user_id, city, address, code, tel, profile_pic)
VALUES (1, 'Paris', '42 Rue de l''Exemple', '75008', '+33 6 12 34 56 78', NULL);

--==============================================================================
-- SUBJECTS
--==============================================================================
CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

--==============================================================================
-- CHILDS
--==============================================================================
CREATE TABLE childs (
    id SERIAL PRIMARY KEY,
    parent_id INT NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    level school_level NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_child_parent 
        FOREIGN KEY (parent_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE
);

--==============================================================================
-- PROF_SUBJECTS
--==============================================================================
CREATE TABLE prof_subjects (
    prof_id INT NOT NULL,
    subject_id INT NOT NULL,
    level school_level NOT NULL,
    
    PRIMARY KEY (prof_id, subject_id, level),
    
    CONSTRAINT fk_ps_prof 
        FOREIGN KEY (prof_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_ps_subject 
        FOREIGN KEY (subject_id) 
        REFERENCES subjects(id) 
        ON DELETE CASCADE
);

--==============================================================================
-- SESSIONS
--==============================================================================
CREATE TABLE sessions (
    id SERIAL PRIMARY KEY,
    prof_id INT NOT NULL,
    parent_id INT NOT NULL,
    subject_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    visio BOOLEAN DEFAULT FALSE,
    price DECIMAL(10, 2) NOT NULL,
    
    CONSTRAINT fk_session_prof 
        FOREIGN KEY (prof_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_session_parent 
        FOREIGN KEY (parent_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_session_subject 
        FOREIGN KEY (subject_id) 
        REFERENCES subjects(id) 
        ON DELETE CASCADE
);

--==============================================================================
-- SESSION_CHILD (Inscriptions)
--==============================================================================
CREATE TABLE session_child (
    child_id INT NOT NULL,
    session_id INT NOT NULL,
    notes TEXT,
    
    PRIMARY KEY (child_id, session_id),
    
    CONSTRAINT fk_sc_child 
        FOREIGN KEY (child_id) 
        REFERENCES childs(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_sc_session 
        FOREIGN KEY (session_id) 
        REFERENCES sessions(id) 
        ON DELETE CASCADE
);

--==============================================================================
-- RESSOURCES
--==============================================================================
CREATE TABLE ressources (
    id SERIAL PRIMARY KEY,
    session_id INT NOT NULL,
    file_url TEXT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    description TEXT,
    
    CONSTRAINT fk_ressource_session 
        FOREIGN KEY (session_id) 
        REFERENCES sessions(id) 
        ON DELETE CASCADE
);

--==============================================================================
-- REVIEWS
--==============================================================================
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    prof_id INT NOT NULL,
    parent_id INT NOT NULL,
    title VARCHAR(255),
    description TEXT,
    rate INT CHECK (rate >= 0 AND rate <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_review_prof 
        FOREIGN KEY (prof_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_review_parent 
        FOREIGN KEY (parent_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE
);


--==============================================================================
--==============================================================================
-- JEU DE DONNÉES DE TEST (SEED)
--==============================================================================
--==============================================================================

-- 1. Création des utilisateurs supplémentaires (MDP = admin123)
-- Parent (ID 2)
INSERT INTO users (firstname, lastname, email, password, role)
VALUES ('Jean', 'Dupont', 'parent@example.com', '$2b$10$Q37G7N1d/9g2Yv8g7L6n.OYw9r4y5Y7H3P4/p8K5/N0p4C5c0d5hQ', 'PARENT');

-- Professeur (ID 3)
INSERT INTO users (firstname, lastname, email, password, role)
VALUES ('Alice', 'Martin', 'prof@example.com', '$2b$10$Q37G7N1d/9g2Yv8g7L6n.OYw9r4y5Y7H3P4/p8K5/N0p4C5c0d5hQ', 'PROFESSEUR');

-- 2. Infos utilisateurs
-- Infos du Parent
INSERT INTO user_infos (user_id, city, address, code, tel, profile_pic)
VALUES (2, 'Lyon', '10 Rue de la République', '69001', '0611223344', 'https://via.placeholder.com/150');

-- Infos du Prof
INSERT INTO user_infos (user_id, city, address, code, tel, profile_pic)
VALUES (3, 'Lyon', '5 Place Bellecour', '69002', '0699887766', 'https://via.placeholder.com/150');

-- 3. Matières
INSERT INTO subjects (name) VALUES ('Mathématiques'), ('Français'), ('Anglais');

-- 4. Enfants du Parent (ID 2)
INSERT INTO childs (parent_id, firstname, level)
VALUES 
(2, 'Lucas', '6e'),
(2, 'Sophie', 'CM2');

-- 5. Compétences du Prof (Alice - ID 3)
-- Alice enseigne les Maths (ID 1) pour les 6e et 5e
INSERT INTO prof_subjects (prof_id, subject_id, level)
VALUES 
(3, 1, '6e'),
(3, 1, '5e');

-- 6. Sessions (Cours)
-- Cours de Maths pour le Parent 2, donné par Prof 3
INSERT INTO sessions (prof_id, parent_id, subject_id, title, start_time, end_time, visio, price)
VALUES 
(3, 2, 1, 'Soutien Maths - Algèbre', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 1 hour', TRUE, 30.00);

-- 7. Inscription enfant (Lucas participe à la session 1)
INSERT INTO session_child (child_id, session_id, notes)
VALUES (1, 1, 'Lucas a des difficultés avec les équations');

-- 8. Ressources
INSERT INTO ressources (session_id, file_url, file_name, description)
VALUES (1, 'https://example.com/files/algebra.pdf', 'Exercices Algèbre', 'Feuille d''exercices pour le cours');

-- 9. Reviews
INSERT INTO reviews (prof_id, parent_id, title, description, rate)
VALUES (3, 2, 'Excellent cours', 'Alice est très pédagogue, Lucas a adoré.', 5);