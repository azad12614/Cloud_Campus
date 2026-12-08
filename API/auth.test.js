const test = require("node:test");
const assert = require("node:assert/strict");
const { createAuth, signToken, verifyToken } = require("./auth");

const PASSWORD = "correct-horse";
const SECRET = "x".repeat(32);

function makeAuth() {
  return createAuth({ adminPassword: PASSWORD, jwtSecret: SECRET });
}

// Minimal stand-ins for the Express request and response objects.
function makeReq({ method = "POST", ip = "1.1.1.1", body, authorization } = {}) {
  return {
    method,
    ip,
    path: "/x",
    body,
    get: (name) => (name.toLowerCase() === "authorization" ? authorization : undefined),
  };
}

function makeRes() {
  const res = {
    statusCode: 200,
    headers: {},
    payload: undefined,
    set(name, value) {
      res.headers[name] = value;
      return res;
    },
    status(code) {
      res.statusCode = code;
      return res;
    },
    send(payload) {
      res.payload = payload;
      return res;
    },
  };
  return res;
}

function runGuard(auth, req) {
  const res = makeRes();
  let calledNext = false;
  auth.requireAdminForWrites(req, res, () => {
    calledNext = true;
  });
  return { res, calledNext };
}

test.beforeEach((t) => {
  t.mock.method(console, "warn", () => {});
});

test("login with the right password returns a valid admin token", () => {
  const res = makeRes();
  makeAuth().login(makeReq({ body: { password: PASSWORD } }), res);
  assert.equal(res.statusCode, 200);
  const claims = verifyToken(SECRET, res.payload.token, Math.floor(Date.now() / 1000));
  assert.equal(claims.role, "admin");
});

test("login with a wrong or missing password returns 401 and no token", () => {
  const auth = makeAuth();
  for (const body of [{ password: "nope" }, {}, undefined, { password: 123 }]) {
    const res = makeRes();
    auth.login(makeReq({ body }), res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.payload.token, undefined);
  }
});

test("after 5 wrong passwords, even the right password gets 429 with Retry-After", () => {
  const auth = makeAuth();
  for (let i = 0; i < 5; i += 1) {
    auth.login(makeReq({ body: { password: "nope" } }), makeRes());
  }
  const res = makeRes();
  auth.login(makeReq({ body: { password: PASSWORD } }), res);
  assert.equal(res.statusCode, 429);
  assert.ok(Number(res.headers["Retry-After"]) > 0);
  assert.equal(res.payload.token, undefined);
});

test("the limit is per IP, and a right password clears the count", () => {
  const auth = makeAuth();
  for (let i = 0; i < 5; i += 1) {
    auth.login(makeReq({ ip: "2.2.2.2", body: { password: "nope" } }), makeRes());
  }
  const other = makeRes();
  auth.login(makeReq({ ip: "3.3.3.3", body: { password: PASSWORD } }), other);
  assert.equal(other.statusCode, 200);

  for (let i = 0; i < 4; i += 1) {
    auth.login(makeReq({ ip: "4.4.4.4", body: { password: "nope" } }), makeRes());
  }
  auth.login(makeReq({ ip: "4.4.4.4", body: { password: PASSWORD } }), makeRes());
  const again = makeRes();
  auth.login(makeReq({ ip: "4.4.4.4", body: { password: "nope" } }), again);
  assert.equal(again.statusCode, 401);
});

test("createAuth fails fast on a missing password or a short secret", () => {
  assert.throws(() => createAuth({ adminPassword: "", jwtSecret: SECRET }), /ADMIN_PASSWORD/);
  assert.throws(() => createAuth({ adminPassword: PASSWORD, jwtSecret: "short" }), /JWT_SECRET/);
  assert.throws(() => createAuth({ adminPassword: PASSWORD, jwtSecret: undefined }), /JWT_SECRET/);
});

test("a write request with no token is rejected with 401", () => {
  const { res, calledNext } = runGuard(makeAuth(), makeReq({ method: "DELETE" }));
  assert.equal(calledNext, false);
  assert.equal(res.statusCode, 401);
});

test("a write request with a bad, forged, or expired token is rejected", () => {
  const auth = makeAuth();
  const now = Math.floor(Date.now() / 1000);
  const expired = signToken(SECRET, now - 9 * 60 * 60);
  const forged = signToken("y".repeat(32), now);
  const badTokens = ["garbage", forged, expired];
  for (const token of badTokens) {
    const { res, calledNext } = runGuard(
      auth,
      makeReq({ method: "PUT", authorization: `Bearer ${token}` })
    );
    assert.equal(calledNext, false);
    assert.equal(res.statusCode, 401);
  }
});

test("a write request with a valid token passes", () => {
  const token = signToken(SECRET, Math.floor(Date.now() / 1000));
  const { calledNext } = runGuard(
    makeAuth(),
    makeReq({ method: "POST", authorization: `Bearer ${token}` })
  );
  assert.equal(calledNext, true);
});

test("read requests pass without a token", () => {
  for (const method of ["GET", "HEAD", "OPTIONS"]) {
    const { calledNext } = runGuard(makeAuth(), makeReq({ method }));
    assert.equal(calledNext, true);
  }
});
