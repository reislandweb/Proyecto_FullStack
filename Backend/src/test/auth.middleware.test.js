const jwt = require('jsonwebtoken');
const authMiddleware = require('../middlewares/auth.middleware');

describe('authMiddleware', () => {
  const secret = 'test-secret-key';

  beforeAll(() => {
    process.env.JWT_SECRET = secret;
  });

  test('debe devolver 401 si no hay token en cookie ni en Authorization', () => {
    const req = { cookies: {}, headers: {} };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('debe adjuntar req.user y llamar a next() si la cookie token es válida', () => {
    const token = jwt.sign({ id: 1, role: 'user' }, secret, { expiresIn: '1h' });
    const req = { cookies: { token }, headers: {} };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(req.user).toMatchObject({ id: 1, role: 'user' });
    expect(next).toHaveBeenCalledTimes(1);
  });
});