process.env.AUTH_RATE_LIMIT_WINDOW_MS = '60000';
process.env.AUTH_RATE_LIMIT_MAX = '2';

const request = require('supertest');
const app = require('../app');
const { createRateLimiter } = require('../middleware/rateLimitMiddleware');

describe('Authentication rate limiting', () => {
  test('shares an attempt budget between registration and login', async () => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await request(app).post('/api/auth/register').send({});
      expect(response.status).toBe(400);
    }

    const loginResponse = await request(app).post('/api/auth/login').send({});
    expect(loginResponse.status).toBe(429);
    expect(loginResponse.body).toEqual({
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
    });
    expect(loginResponse.headers['retry-after']).toBeTruthy();

    const registerResponse = await request(app).post('/api/auth/register').send({});
    expect(registerResponse.status).toBe(429);
  });

  test('limits each client independently and resets after the window', () => {
    let currentTime = 1000;
    const limiter = createRateLimiter({
      windowMs: 5000,
      maxRequests: 1,
      now: () => currentTime,
    });
    const callLimiter = (ip) => {
      const req = { ip };
      const res = {
        set: jest.fn().mockReturnThis(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      };
      const next = jest.fn();
      limiter(req, res, next);
      return { res, next };
    };

    expect(callLimiter('192.0.2.1').next).toHaveBeenCalledTimes(1);

    const blockedRequest = callLimiter('192.0.2.1');
    expect(blockedRequest.next).not.toHaveBeenCalled();
    expect(blockedRequest.res.status).toHaveBeenCalledWith(429);

    expect(callLimiter('192.0.2.2').next).toHaveBeenCalledTimes(1);

    currentTime = 6000;
    expect(callLimiter('192.0.2.1').next).toHaveBeenCalledTimes(1);
  });
});
