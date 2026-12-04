# Shared ledger

Independent TypeScript package for single-currency ledgers, using safe integer minor units. No runtime dependencies, network access or storage.

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm audit --audit-level=high` from this directory.

Balances are positive for creditors and negative for debtors. Settlements record actual transfers, including overpayments (which reverse the balance). Equal splits allocate remainder units deterministically by participant ID. Simplification is greedy, deterministic and conserves balances, not a globally optimal transaction search. Callers must isolate currencies and groups; currency metadata and conversion are separate work.

Snapshot edit/delete helpers do not persist data or implement undo history; validate the resulting snapshot with balances before committing it. The legacy app is not yet wired to this package. Durable atomic writes, undo and encrypted storage are subsequent tasks.
