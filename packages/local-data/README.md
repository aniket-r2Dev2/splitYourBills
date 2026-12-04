# Local data integration

Versioned profile, groups, people and single-currency entries with strict JSON shape and financial reconciliation. The local repository uses the existing encrypted vault and shared ledger. Changes and the latest 20 undo snapshots commit atomically as one encrypted record; rejected or stale writes do not overwrite committed data. Returned snapshots are detached. Idle lock defaults to five minutes; the eventual UI must call touch on activity and discard its own decrypted copies when locked.

The history is bounded by count and the vault's 8 MiB plaintext limit; very large histories may reject a write, never silently discard data. Currency is a three-letter identifier, not yet an ISO registry or conversion service. Profile identity is local only. UI, native adapter, cross-device sync and deployment remain pending.

Run npm ci, npm run lint, npm run typecheck and npm test here. Browser CI builds the package and exercises actual IndexedDB, reload, stale writes, undo and backup restore on Chromium.
