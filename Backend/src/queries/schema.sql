
--  REINICIO DE TABLAS (DROP)

DROP TABLE IF EXISTS bodies CASCADE;
DROP TABLE IF EXISTS users CASCADE;


--  CREACIÓN DE ESTRUCTURA (SCHEMA)
CREATE TABLE IF NOT EXISTS users (
    users_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password TEXT,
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


--  DATOS DE PRUEBA (SEED)

-- Insertar usuario de prueba
INSERT INTO users (username, email, password, role)
VALUES (
  'admin_prueba',
  'admin@cosmosvault.test',
  '123456',
  'user'
)
ON CONFLICT (email) DO NOTHING;

-- Insertar cuerpo celeste asociado a ese usuario
INSERT INTO bodies (name, body_type, description, metrics, image_url, users_id)
VALUES (
  'Saturno',
  'planet',
  'Gigante gaseoso con un prominente sistema de anillos y decenas de lunas.',
  '{"radius_km": 58232, "orbital_period_years": 29.45}'::jsonb,
  'https://ejemplo.test/saturno.jpg',
  (SELECT users_id FROM users WHERE email = 'admin@cosmosvault.test')
);


-- COMPROBACIÓN FINAL
SELECT users_id, username, email, role FROM users;
SELECT bodies_id, name, body_type, users_id FROM bodies;



--PRUEBA MANUAL DE BORRADO EN CASCADA
DELETE FROM users WHERE email = 'admin@cosmosvault.test';
SELECT * FROM bodies;