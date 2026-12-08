const request = require('supertest');
const app = require('../app.js');

describe('Rutas de autenticación', () => {
  test('GET /api/auth/me sin sesión devuelve 401', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.statusCode).toBe(401);
  });

  test('GET / devuelve 200 con mensaje de comprobación', async () => {
    const response = await request(app).get('/');

    expect(response.statusCode).toBe(200);
    expect(response.text).toContain('Hola People');
  });
});
