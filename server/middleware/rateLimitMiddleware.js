const parsePositiveInteger = (value, defaultValue, variableName) => {
  if (value === undefined || value === '') return defaultValue;

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error(`${variableName} must be a positive integer`);
  }
  return parsed;
};

const resolvePositiveInteger = (value, envName, defaultValue) =>
  parsePositiveInteger(
    value === undefined ? process.env[envName] : value,
    defaultValue,
    envName
  );

const createRateLimiter = ({ windowMs, maxRequests, now = Date.now } = {}) => {
  const duration = resolvePositiveInteger(
    windowMs,
    'AUTH_RATE_LIMIT_WINDOW_MS',
    15 * 60 * 1000,
  );
  const limit = resolvePositiveInteger(
    maxRequests,
    'AUTH_RATE_LIMIT_MAX',
    10,
  );
  const requestsByIp = new Map();

  const cleanup = setInterval(() => {
    const currentTime = now();
    for (const [ip, entry] of requestsByIp) {
      if (entry.resetAt <= currentTime) requestsByIp.delete(ip);
    }
  }, Math.min(duration, 60 * 1000));
  if (typeof cleanup.unref === 'function') cleanup.unref();

  return (req, res, next) => {
    const currentTime = now();
    const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
    let entry = requestsByIp.get(ip);

    if (!entry || entry.resetAt <= currentTime) {
      entry = { count: 0, resetAt: currentTime + duration };
      requestsByIp.set(ip, entry);
    }

    entry.count += 1;
    if (entry.count > limit) {
      res.set(
        'Retry-After',
        String(Math.max(1, Math.ceil((entry.resetAt - currentTime) / 1000)))
      );
      return res.status(429).json({
        success: false,
        message: 'Too many authentication attempts. Please try again later.',
      });
    }

    return next();
  };
};

const authRateLimiter = createRateLimiter();

module.exports = { authRateLimiter, createRateLimiter };
