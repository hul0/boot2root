import assert from "node:assert/strict"

import { verifyCsrf } from "../lib/auth/csrf"
import { hashFlag, verifyFlag } from "../lib/security/flags"
import { checkRateLimit } from "../lib/security/rate-limit"
import { isSafeHttpUrl, sanitizeExternalUrl } from "../lib/security/url"

process.env.FLAG_HMAC_SECRET = "test-secret-at-least-16-bytes-long"

// 1. Flag HMAC & constant-time verification
const expectedHash = hashFlag("b2r{hello_world}")
assert.equal(verifyFlag("b2r{hello_world}", expectedHash), true)
assert.equal(verifyFlag("  b2r{hello_world}  ", expectedHash), true)
assert.equal(verifyFlag("b2r{wrong_flag}", expectedHash), false)
assert.equal(verifyFlag("b2r{hello_world}", "invalid-hex"), false)

// 2. External URL sanitization
assert.equal(isSafeHttpUrl("https://meet.google.com/abc-defg-hij"), true)
assert.equal(isSafeHttpUrl("http://localhost:8000"), true)
assert.equal(isSafeHttpUrl("javascript:alert(1)"), false)
assert.equal(isSafeHttpUrl("data:text/html,<script>alert(1)</script>"), false)
assert.equal(sanitizeExternalUrl("  https://example.com/lab  "), "https://example.com/lab")
assert.equal(sanitizeExternalUrl("javascript:void(0)"), null)

// 3. Rate limiter
const rlKey = `test:${Date.now()}`
assert.equal(checkRateLimit(rlKey, 2, 10_000).allowed, true)
assert.equal(checkRateLimit(rlKey, 2, 10_000).allowed, true)
assert.equal(checkRateLimit(rlKey, 2, 10_000).allowed, false)

// 4. CSRF verification
const missingHeaderReq = new Request("https://boot2root.local/api/test", {
  method: "POST",
})
assert.equal(verifyCsrf(missingHeaderReq), false)

const crossOriginReq = new Request("https://boot2root.local/api/test", {
  method: "POST",
  headers: {
    "x-b2r-csrf": "1",
    origin: "https://evil.example",
    host: "boot2root.local",
  },
})
assert.equal(verifyCsrf(crossOriginReq), false)

const validPostReq = new Request("https://boot2root.local/api/test", {
  method: "POST",
  headers: {
    "x-b2r-csrf": "1",
    origin: "https://boot2root.local",
    host: "boot2root.local",
  },
})
assert.equal(verifyCsrf(validPostReq), true)

console.log("All security unit checks passed.")
