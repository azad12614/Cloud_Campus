// Parses TRUST_PROXY: the number of proxy hops in front of the API.
// Unset or empty means no proxy (local use), so req.ip is the socket address.
// Fails fast. Anything but a whole number stops the API at startup.
// Do not use "true" here: it trusts every X-Forwarded-For entry, so a client can fake its address.
function parseTrustProxy(raw) {
  const value = (raw ?? "").trim();
  if (value === "") {
    return false;
  }
  if (!/^\d+$/.test(value)) {
    throw new Error(
      `TRUST_PROXY must be a whole number of proxy hops, for example 1: ${value}`
    );
  }
  return Number(value);
}

module.exports = { parseTrustProxy };
