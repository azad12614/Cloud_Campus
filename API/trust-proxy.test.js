const test = require("node:test");
const assert = require("node:assert/strict");
const { parseTrustProxy } = require("./trust-proxy");

test("unset or empty means no proxy", () => {
  assert.equal(parseTrustProxy(undefined), false);
  assert.equal(parseTrustProxy(""), false);
  assert.equal(parseTrustProxy("  "), false);
});

test("a whole number is the hop count", () => {
  assert.equal(parseTrustProxy("1"), 1);
  assert.equal(parseTrustProxy(" 2 "), 2);
  assert.equal(parseTrustProxy("0"), 0);
});

test("anything else throws", () => {
  for (const bad of ["true", "-1", "1.5", "one", "1,2", "loopback"]) {
    assert.throws(() => parseTrustProxy(bad), /TRUST_PROXY/);
  }
});
