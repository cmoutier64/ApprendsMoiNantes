CREATE TYPE user_role AS ENUM ('PROFESSEUR', 'ADMIN', 'PARENT');

DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS user_infos;

-- USERS 
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (firstname, lastname, email, password, role)
VALUES (
    'Admin',
    'Root',
    'admin@example.com',
    -- (hachage de 'admin123')
    '$2b$10$Q37G7N1d/9g2Yv8g7L6n.OYw9r4y5Y7H3P4/p8K5/N0p4C5c0d5hQ',
    'ADMIN'
);

--==============================================================================
--==============================================================================

--USER_INFOS
CREATE TABLE user_infos (
    user_id INT PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    code VARCHAR(20),
    tel VARCHAR(30),
    profile_pic TEXT,

    CONSTRAINT fk_user
        FOREIGN KEY (user_id) 
        REFERENCES users(id)
        ON DELETE CASCADE
);


INSERT INTO user_infos (user_id, city, address, code, tel, profile_pic)
VALUES (
    1,
    'Paris',
    '42 Rue de l''Exemple',
    '75008',
    '+33 6 12 34 56 78',
    NULL
);