# Local vault foundation

A browser-compatible TypeScript encrypted JSON vault with no runtime dependencies. Run npm ci, npm run lint, npm run typecheck, npm test, and npm audit --audit-level=high in this directory.

AES-256-GCM with a fresh random 96-bit nonce on every seal, PBKDF2-SHA-256 with 600,000 iterations and random 128-bit salt, nonextractable CryptoKey, authenticated format context, strict version and size bounds. User passphrases never persist. Payload schema validation is supplied by the caller. Require a long unique passphrase; no remote recovery exists. Benchmark derivation on target devices before release.

IndexedDB stores one opaque encrypted record; atomic compare-and-swap protects against stale writers. The caller must unlock again after a write conflict. Encrypted backup can be downloaded while locked; restore authenticates and validates before replacing the record, with explicit overwrite consent. A successful restore locks the session. Keep independent backups because browser storage can be evicted or cleared.

Lock drops the vault's key reference and prevents a pending operation from reopening the session. A write already submitted to storage may still finish. JavaScript cannot guarantee memory erasure; callers must discard decrypted data on lock. This does not protect against XSS, compromised devices, weak passphrases, or replacement with an older valid encrypted snapshot. No centralized identity or cross-device synchronization is provided.

Current tests exercise the vault via an atomic in-memory adapter, not a real browser database. Browser integration, local profile schema, persistent undo, auto-lock scheduling, secure native adapter, data deletion and UI remain subsequent increments. No existing app data is migrated or modified.
