# Abuse-Resistant OTP Authentication System

A secure OTP-based login backend built with Node.js and Express. The system generates one-time codes, enforces rate limits, and prevents brute-force attacks, code reuse, and SMS/email budget exhaustion.

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. (Development) Start with auto-reload
npm run dev
```

The server starts on `http://localhost:3000`.

## API Endpoints

### POST `/auth/send`

Request a new OTP for an identifier (email or phone).

```bash
curl -X POST http://localhost:3000/auth/send \
  -H "Content-Type: application/json" \
  -d '{"identifier": "user@example.com"}'
```

**Success (200):**
```json
{ "message": "OTP sent to user@example.com" }
```

**Rate limited (429):**
```json
{ "message": "Rate limit exceeded. Max 3 OTP requests per 10 minutes." }
```

### POST `/auth/verify`

Verify a submitted OTP code.

```bash
curl -X POST http://localhost:3000/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"identifier": "user@example.com", "code": "123456"}'
```

**Success (200):**
```json
{ "message": "Verified", "session_token": "<random_opaque_string>" }
```

**Failure (400):**
```json
{ "message": "Invalid or expired code", "attempts_remaining": 3 }
```

**Locked (429):**
```json
{ "message": "Too many incorrect attempts. This OTP has been locked. Please request a new code." }
```

## CSPRNG Function Choice

OTP generation uses **`crypto.randomInt()`** from Node.js's built-in `crypto` module. This is a cryptographically secure pseudorandom number generator (CSPRNG) that sources entropy from the operating system. It is explicitly designed for generating unpredictable random integers within a range, unlike `Math.random()` which uses a deterministic PRNG and is unsuitable for security-sensitive values.

## Hashing Approach

OTPs are hashed using **SHA-256** via `crypto.createHash('sha256')` before storage. The plaintext code is never persisted.

**Why SHA-256 instead of bcrypt?**

- A 6-digit OTP has only 900,000 possible values. Bcrypt's slow hashing would not meaningfully protect against offline enumeration of such a small keyspace if the database were leaked. SHA-256 is sufficient because runtime protection (attempt limits, expiry, single-use flags) is the primary defense — not hash computational cost.
- SHA-256 is faster, avoiding unnecessary latency on each verify request.
- The real defense against brute-force is the **5-attempt lockout** at the application layer, not the hash algorithm.

## Rate Limiting

Two independent, per-identifier rate limits are enforced in-memory:

| Limit | Scope | Rule | Enforcement |
|-------|-------|------|-------------|
| **Send rate limit** | Per identifier | Max 3 `/auth/send` requests per 10-minute sliding window | Middleware on `/auth/send`; returns 429 |
| **Brute-force limit** | Per identifier per OTP | Max 5 incorrect `/auth/verify` attempts per OTP | Checked in service layer; returns 429, OTP is locked |

Both limits are tracked per identifier (email/phone), not per IP address. Data is stored in-memory using `Map` objects.

## OTP Delivery

No real SMS or email provider is integrated. **The OTP is logged to the server console** during development. Check the terminal output after calling `/auth/send` to see the generated code.

## Security Analysis: If the OTP Table Were Leaked

### What an attacker COULD recover:
- **Identifiers** (email addresses / phone numbers) — stored in plaintext as map keys.
- **SHA-256 hashes of OTPs** — since the OTP space is only 900,000 values (100000–999999), an attacker could precompute a rainbow table of all possible 6-digit SHA-256 hashes in under a second and recover every plaintext OTP from the leaked hashes.
- **Metadata** — creation timestamps, expiry times, used flags, and attempt counters.

### What an attacker could NOT do:
- **Use recovered OTPs** — if the `used` flag is `true`, the code has already been consumed and cannot be replayed. If the code has expired, it will be rejected regardless.
- **Bypass rate limits** — rate limits are enforced at the application layer. Even with the plaintext code, the attacker must submit through the API, which enforces all checks.
- **Access session tokens** — session tokens are generated only on successful verification and are not stored in the OTP table.

### Honest assessment:
SHA-256 does **not** protect the OTP confidentiality against an offline attacker with access to the data store, because the keyspace (900K values) is trivially enumerable. The hash serves primarily as a defense-in-depth measure and ensures the plaintext is not visible to casual database access, logs, or accidental exposure. The true security of this system relies on **short expiry (10 min)**, **single-use invalidation**, and **attempt-count lockout** — all enforced at runtime.

If stronger hash-based protection of the OTP value were needed, bcrypt with a high cost factor would raise the bar for offline enumeration, but it would not make it infeasible given the small keyspace.
