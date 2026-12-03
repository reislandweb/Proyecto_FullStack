-- Active: 1796301980381@@dpg-dc8m45q9lscs738m0dn0-a.frankfurt-postgres.render.com@5432@cosmosvault

-- CREACION DE TABLAS
CREATE TABLE IF NOT EXISTS users (
    users_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash TEXT,
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE TABLE IF NOT EXISTS bodies (
    bodies_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    body_type VARCHAR(40) NOT NULL,
    description TEXT NOT NULL,
    metrics JSONB,
    image_url TEXT,
    users_id INT NOT NULL,
    FOREIGN KEY (users_id) REFERENCES users(users_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
    
);
