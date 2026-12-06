const crypto = require("node:crypto");

const TOKEN_TTL_SECONDS = 8 * 60 * 60;
const MIN_SECRET_LENGTH = 32;
const MAX_FAILED_LOGINS = 5;
const LOGIN_WINDOW_SECONDS = 15 * 60;
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// The header is fixed. A token with any other header (for example alg "none") is rejected.
const HEADER = Buffer.from(
  JSON.stringify({ alg: "HS256", typ: "JWT" })
).toString("base64url");

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest();
}

function sign(secret, data) {
  return crypto.createHmac("sha256", secret).update(data).digest();
}

function signToken(secret, nowSeconds) {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      iat: nowSeconds,
      exp: nowSeconds + TOKEN_TTL_SECONDS,
    })
  ).toString("base64url");
  const signature = sign(secret, `${HEADER}.${payload}`).toString("base64url");
  return `${HEADER}.${payload}.${signature}`;
}

// Returns the claims of a valid admin token, or null.
function verifyToken(secret, token, nowSeconds) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  if (header !== HEADER) return null;

  const expected = sign(secret, `${header}.${payload}`);
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(actual, expected)) return null;

  let claims;
  try {
    claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (claims === null || typeof claims !== "object") return null;
  if (claims.role !== "admin") return null;
  if (!Number.isInteger(claims.exp) || claims.exp <= nowSeconds) return null;
  return claims;
}

// Counts wrong passwords per key. After MAX_FAILED_LOGINS, the key is blocked until its window ends.
// It lives in memory, so it resets when the API restarts.
function createLoginLimiter(now) {
  const failures = new Map();

  function prune() {
    for (const [key, entry] of failures) {
      if (entry.resetAt <= now()) failures.delete(key);
    }
  }

  return {
    retryAfterSeconds(key) {
      prune();
      const entry = failures.get(key);
      if (entry === undefined || entry.count < MAX_FAILED_LOGINS) return 0;
      return entry.resetAt - now();
    },
    recordFailure(key) {
      const entry = failures.get(key);
      if (entry !== undefined && entry.resetAt > now()) {
        entry.count += 1;
      } else {
        failures.set(key, { count: 1, resetAt: now() + LOGIN_WINDOW_SECONDS });
      }
    },
    clear(key) {
      failures.delete(key);
    },
  };
}

function readBearerToken(req) {
  const header = req.get("authorization");
  if (typeof header !== "string") return null;
  const [scheme, token, ...rest] = header.split(" ");
  if (scheme !== "Bearer" || !token || rest.length > 0) return null;
  return token;
}

function createAuth({ adminPassword, jwtSecret }) {
  if (!adminPassword) {
    throw new Error("ADMIN_PASSWORD is missing. Set it in API/.env.");
  }
  if (!jwtSecret || jwtSecret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters. Set it in API/.env.`
    );
  }

  const expectedPasswordDigest = sha256(adminPassword);
  const now = () => Math.floor(Date.now() / 1000);

  const limiter = createLoginLimiter(now);

  function login(req, res) {
    const waitSeconds = limiter.retryAfterSeconds(req.ip);
    if (waitSeconds > 0) {
      console.warn(`Denied: too many wrong passwords from ${req.ip}`);
      res.set("Retry-After", String(waitSeconds));
      return res.status(429).send({ error: "Too many attempts. Try later." });
    }

    const given = req.body?.password;
    const isCorrect =
      typeof given === "string" &&
      crypto.timingSafeEqual(sha256(given), expectedPasswordDigest);
    if (!isCorrect) {
      limiter.recordFailure(req.ip);
      console.warn(`Denied: wrong admin password from ${req.ip}`);
      return res.status(401).send({ error: "Wrong password" });
    }
    limiter.clear(req.ip);
    return res.send({ token: signToken(jwtSecret, now()) });
  }

  // Fail closed: every method that is not read-only needs a valid admin token.
  function requireAdminForWrites(req, res, next) {
    if (SAFE_METHODS.has(req.method)) return next();
    const token = readBearerToken(req);
    if (token !== null && verifyToken(jwtSecret, token, now()) !== null) {
      return next();
    }
    console.warn(`Denied: ${req.method} ${req.path} without a valid token from ${req.ip}`);
    return res.status(401).send({ error: "Sign in required" });
  }

  return { login, requireAdminForWrites };
}

module.exports = { createAuth, createLoginLimiter, signToken, verifyToken };
