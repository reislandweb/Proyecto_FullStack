
-- Insertar datos en la tabla users
INSERT INTO users (username, email, password_hash, role)
VALUES (
  'admin_prueba',
  'admin@cosmosvault.test',
  'hash_temporal_de_prueba',
  'user'
)
ON CONFLICT (email) DO NOTHING;

-- Insertar datos en la tabla bodies
INSERT INTO bodies (name, body_type, description, metrics, image_url, users_id)
VALUES (
  'Saturno',
  'planet',
  'Gigante gaseoso con un prominente sistema de anillos y decenas de lunas.',
  '{"radius_km": 58232, "orbital_period_years": 29.45}'::jsonb,
  'https://ejemplo.test/saturno.jpg',
  (SELECT users_id FROM users WHERE email = 'admin@cosmosvault.test')
);

--Borrado en cascada(solo PostgreSQL no favoritos)

SELECT users_id, username, email FROM users;
SELECT bodies_id, name, users_id FROM bodies;

DELETE FROM users WHERE email = 'admin@cosmosvault.test';