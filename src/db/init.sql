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
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;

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
-- CONVERSATIONS
--==============================================================================

CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    prof_id INTEGER NOT NULL,
    parent_id INTEGER NOT NULL, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (prof_id) REFERENCES users(id),
    FOREIGN KEY (parent_id) REFERENCES users(id)
);

--==============================================================================
-- MESSAGES
--==============================================================================
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE, -- Pour savoir si le message a été vu
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL
);


--==============================================================================
--==============================================================================
-- JEU DE DONNÉES DE TEST (SEED)
--==============================================================================
--==============================================================================

-- =============================================================================
-- USERS
-- =============================================================================
INSERT INTO users (firstname, lastname, email, password, role) VALUES
('Admin',  'Root',    'admin@example.com',  '$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm', 'ADMIN'),
('Paul',   'Martin',  'prof1@example.com',  '$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm', 'PROFESSEUR'),
('Claire', 'Durand',  'prof2@example.com',  '$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm', 'PROFESSEUR'),
('Julie',  'Dupont',  'parent1@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm', 'PARENT'),
('Thomas', 'Bernard', 'parent2@example.com','$2b$10$Selk.xWxU6glyRqowRqEmeomk9dV.TuqmU9n2pZ6Euteqlo/9VsZm', 'PARENT');

-- IDs AUTOMATIQUES :
-- 1 = Admin
-- 2 = Prof 1
-- 3 = Prof 2
-- 4 = Parent 1
-- 5 = Parent 2


-- =============================================================================
-- USER_INFOS
-- =============================================================================
INSERT INTO user_infos (user_id, city, address, code, tel) VALUES
(1, 'Paris',     '1 Rue Admin',        '75000', '0600000000'),
(2, 'Lyon',      '10 Rue des Profs',    '69000', '0600000001'),
(3, 'Marseille', '20 Avenue Savoirs',   '13000', '0600000002'),
(4, 'Paris',     '25 Rue des Parents',  '75000', '0600000003'),
(5, 'Lille',     '8 Rue des Enfants',   '59000', '0600000004');

-- =============================================================================
-- SUBJECTS 677777777777777777777777777777777777777777777777777777777
-- =============================================================================
INSERT INTO subjects (name) VALUES
('Mathématiques'),
('Français'),
('Physique'),
('Chimie'),
('Anglais'),
('Histoire');

-- IDs :
-- 1 Maths, 2 Français, 3 Physique, 4 Chimie, 5 Anglais, 6 Histoire


-- =============================================================================
-- CHILDS
-- =============================================================================
INSERT INTO childs (parent_id, firstname, level) VALUES
(4, 'Lucas', 'CM1'),
(4, 'Emma',  'CE2'),
(5, 'Noah',  '6e'),
(5, 'Léa',   'CM2');

-- IDs :
-- 1 Lucas, 2 Emma, 3 Noah, 4 Léa


-- =============================================================================
-- PROF_SUBJECTS
-- =============================================================================
INSERT INTO prof_subjects (prof_id, subject_id, level) VALUES
(2, 1, 'CM1'), -- Prof1 Maths CM1
(2, 2, 'CE2'), -- Prof1 Français CE2
(2, 3, '6e'),  -- Prof1 Physique 6e
(3, 5, 'CM2'), -- Prof2 Anglais CM2
(3, 6, '6e');  -- Prof2 Histoire 6e


-- =============================================================================
-- SESSIONS
-- =============================================================================
INSERT INTO sessions (prof_id, parent_id, subject_id, title, start_time, end_time, visio, price) VALUES
(2, 4, 1, 'Soutien Maths CM1', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 1 hour', true,  30.00),
(2, 4, 2, 'Français CE2',     NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 1 hour', false, 25.00),
(3, 5, 5, 'Anglais CM2',      NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days 1 hour', true,  28.00),
(3, 5, 6, 'Histoire 6e',      NOW() + INTERVAL '4 days', NOW() + INTERVAL '4 days 1 hour', false, 32.00);

-- IDs :
-- 1, 2, 3, 4


-- =============================================================================
-- SESSION_CHILD
-- =============================================================================
INSERT INTO session_child (child_id, session_id, notes) VALUES
(1, 1, 'Très bon élève'),
(2, 2, 'En progrès'),
(3, 3, 'Motivé'),
(4, 4, 'Excellent');


-- =============================================================================
-- RESSOURCES
-- =============================================================================
INSERT INTO ressources (session_id, file_url, file_name, description) VALUES
(1, 'https://example.com/maths_cm1.pdf',    'maths_cm1.pdf',    'Exercices Maths CM1'),
(2, 'https://example.com/francais_ce2.pdf', 'francais_ce2.pdf', 'Lecture CE2'),
(3, 'https://example.com/anglais_cm2.pdf',  'anglais_cm2.pdf',  'Vocabulaire Anglais'),
(4, 'https://example.com/histoire_6e.pdf',  'histoire_6e.pdf',  'Fiches Histoire');


-- =============================================================================
-- REVIEWS
-- =============================================================================
INSERT INTO reviews (prof_id, parent_id, title, description, rate) VALUES
(2, 4, 'Super prof',           'Très pédagogue avec mon fils', 5),
(2, 4, 'Bon suivi',            'Cours clairs et efficaces',    4),
(3, 5, 'Excellente prof',      'Ma fille adore',               5),
(3, 5, 'Très professionnelle', 'Contenu de qualité',           5);


-- =============================================================================
-- CONVERSATIONS (SEED)
-- =============================================================================

-- 1. Conversation entre Paul (Prof, ID 2) et Julie (Parent, ID 4)
-- Date : Il y a 2 jours
INSERT INTO conversations (prof_id, parent_id, created_at, updated_at) 
VALUES (2, 4, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day');

-- 2. Conversation entre Claire (Prof, ID 3) et Julie (Parent, ID 4)
-- Date : Récemment (Il y a 1 heure)
INSERT INTO conversations (prof_id, parent_id, created_at, updated_at) 
VALUES (3, 4, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 hour');

-- 4. Conversation entre Claire (Prof, ID 3) et Thomas (Parent, ID 5)
-- Date : Très récent
INSERT INTO conversations (prof_id, parent_id, created_at, updated_at) 
VALUES (3, 5, NOW() - INTERVAL '3 days', NOW() - INTERVAL '10 minutes');


-- =============================================================================
-- MESSAGES (SEED)
-- =============================================================================

-- IDs RAPPEL :
-- 2 = Paul (Prof)
-- 3 = Claire (Prof)
-- 4 = Julie (Parent de Lucas/Emma)
-- 5 = Thomas (Parent de Noah/Léa)

-- CONVERSATION 1 : Paul (2) & Julie (4)
-- Sujet : Soutien Maths Lucas
INSERT INTO messages (conversation_id, sender_id, content, is_read, created_at) VALUES
(1, 4, 'Bojor ce serait pour kbb soce blosh.', TRUE, NOW() - INTERVAL '5 days 10 hours'),
(1, 2, 'ya pu soce blosh degage de mon kbb.', TRUE, NOW() - INTERVAL '5 days 9 hours'),
(1, 2, 'sac a merde.', TRUE, NOW() - INTERVAL '5 days 9 hours'),
(1, 4, 'mousiou me parle pas comme ca jvais trenvoyer a istanbul.', TRUE, NOW() - INTERVAL '5 days 8 hours'),
(1, 4, 'je vais prendre panini nutella supplement nutella ', TRUE, NOW() - INTERVAL '5 days 8 hours'),
(1, 2, 'oui donc ya pa nutella non plus', TRUE, NOW() - INTERVAL '5 days 7 hours'),
(1, 4, 'wsh ya rien ici ou quoi.', TRUE, NOW() - INTERVAL '2 days'),
(1, 2, 'prend veggie bourgir comme tout le monde tu casses les couilles pour rien la', TRUE, NOW() - INTERVAL '1 day 18 hours'),
(1, 4, 'vsy 48 vggi burgir svp .', TRUE, NOW() - INTERVAL '1 day 17 hours'),
(1, 2, 'tres bien ce sera la commande 30485472415663.', TRUE, NOW() - INTERVAL '1 day 16 hours');

-- CONVERSATION 2 : Claire (3) & Julie (4)
-- Sujet : Anglais Emma
INSERT INTO messages (conversation_id, sender_id, content, is_read, created_at) VALUES
(2, 3, 'Bonjour Madame Dupont. Juste un petit mot pour vous dire qu''Emma participe beaucoup en classe.', TRUE, NOW() - INTERVAL '7 days'),
(2, 4, 'Bonjour Madame Durand. Elle adore vos cours d''anglais !', TRUE, NOW() - INTERVAL '7 days'),
(2, 4, 'Elle chante même les chansons à la maison.', TRUE, NOW() - INTERVAL '6 days'),
(2, 3, 'Ahah c''est génial !', TRUE, NOW() - INTERVAL '6 days'),
(2, 3, 'Par contre, elle a oublié son cahier la dernière fois.', TRUE, NOW() - INTERVAL '2 days 10 hours'),
(2, 4, 'Oh mince, je vais vérifier son cartable ce soir.', TRUE, NOW() - INTERVAL '2 days 9 hours'),
(2, 3, 'Rien de grave.', TRUE, NOW() - INTERVAL '2 days'),
(2, 3, 'Je voulais aussi vous parler des prochains devoirs.', FALSE, NOW() - INTERVAL '1 hour 30 minutes'),
(2, 3, 'Il faudrait qu''elle lise le petit livre que je lui ai prêté.', FALSE, NOW() - INTERVAL '1 hour');

-- CONVERSATION 3 : Paul (2) & Thomas (5)
-- Sujet : Administratif
INSERT INTO messages (conversation_id, sender_id, content, is_read, created_at) VALUES
(3, 5, 'Bonjour, avez-vous reçu mon virement pour les cours de Noah ?', TRUE, NOW() - INTERVAL '15 days'),
(3, 2, 'Bonjour Monsieur Bernard. Laissez-moi vérifier.', TRUE, NOW() - INTERVAL '14 days'),
(3, 2, 'Oui, tout est bon, merci.', TRUE, NOW() - INTERVAL '14 days'),
(3, 5, 'Parfait. Noah sera absent la semaine prochaine (voyage scolaire).', TRUE, NOW() - INTERVAL '10 days'),
(3, 2, 'C''est noté, merci de me prévenir.', TRUE, NOW() - INTERVAL '9 days'),
(3, 2, 'On rattrapera ça à son retour.', TRUE, NOW() - INTERVAL '9 days');

-- CONVERSATION 4 : Claire (3) & Thomas (5)
-- Sujet : Histoire 6e (Nouvelle couv)
INSERT INTO messages (conversation_id, sender_id, content, is_read, created_at) VALUES
(4, 5, 'Bonjour, je suis le père de Noah (6e).', TRUE, NOW() - INTERVAL '3 days'),
(4, 3, 'Bonjour Monsieur. Enchantée.', TRUE, NOW() - INTERVAL '3 days'),
(4, 5, 'Noah a des difficultés à retenir les dates en Histoire.', TRUE, NOW() - INTERVAL '3 days'),
(4, 3, 'Je peux lui donner des fiches mémo, ça aide beaucoup.', TRUE, NOW() - INTERVAL '2 days'),
(4, 5, 'Ce serait super, merci.', TRUE, NOW() - INTERVAL '2 days'),
(4, 3, 'Je lui donnerai demain.', TRUE, NOW() - INTERVAL '1 day'),
(4, 5, 'Merci !', FALSE, NOW() - INTERVAL '10 minutes');