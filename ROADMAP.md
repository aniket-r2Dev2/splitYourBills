# Product roadmap

> **Status:** Planning baseline as of 2026-12-04. This roadmap describes desired product capabilities, not a claim that the current app is release-ready. Use this document and the linked GitHub issues as the source of truth; revisit status after every merged feature.

## Product goal

Build a fast, reliable, privacy-conscious shared-expense tracker for friends, roommates, families, and trips. The core experience should remain **ad-free and without arbitrary daily expense-entry limits**, subject to sustainable operating costs. Prioritize correctness, transparent balances, and useful free functionality. Use an original product experience and respect third-party intellectual property.

## How to read the audit

- **Code present:** Source code exists, but runtime behavior has **not** been independently validated in a real multi-user environment.
- **Partial:** A database model, API, or UI exists, but the feature is incomplete, unwired, or has correctness/security gaps.
- **Not implemented:** No usable end-to-end feature was found on the current default branch.
- Status is based on an inspection of `main` at `fe16d5e`; update after implementation and verification, not merely after an issue closes.

## Feature inventory and parity goals

| Area | Capability | Current status | Target |
| --- | --- | --- | --- |
| Account | Email/password registration, login, logout | Code present | Maintain, integration-test |
| Account | Password recovery, profile editing, account/data deletion | Not implemented | P2/P4 |
| Account | Cross-device cloud data access | Partial (Supabase backend) | P0/P3 |
| Groups | Create and view multiple groups | Code present | P0 validation |
| Groups | Invite/join by email or link, pending invites | Not implemented | P1 |
| Groups | Add/remove members, safe exits, member placeholders | Partial (API only) | P1 |
| Groups | Rename, archive, delete, configure groups | Not implemented | P1 |
| Friends | One-to-one expenses, friend balance and activity | Not implemented | P1 |
| Expenses | Create expense, choose date/participants, view detail | Code present | P0 validation |
| Expenses | Multiple payers | Code present | P0 validation |
| Expenses | Equal splits | Partial (rounding edge case) | P0 |
| Expenses | Exact custom amount splits | Code present | P0 validation |
| Expenses | Percentages, shares, adjustment splits | Not implemented | P1 |
| Expenses | Refunds / reimbursement allocations | Not implemented | P1 |
| Expenses | Edit and delete in live UI | Partial (API/modal exists; live UI says Coming Soon) | P0 |
| Expenses | Undo / restore deletion | Not implemented | P0 |
| Expenses | Categories and notes | Partial (category database field) | P2 |
| Expenses | Comments, activity history, audit trail | Not implemented | P2 |
| Expenses | Search, sort, filters | Not implemented | P2 |
| Expenses | Recurring expenses and scheduled reminders | Not implemented | P2 |
| Expenses | Unlimited daily entries | No application cap found | Preserve |
| Balances | Group balances and debt simplification | Partial (does not reconcile recorded settlements) | P0 |
| Balances | Record external settlement, partial settlement and history | Partial (code/schema mismatch) | P0 |
| Balances | Toggle debt simplification for a group | Not implemented | P1 |
| Balances | Global amount owed and owing | Not implemented | P1 |
| Currencies | Per-expense currencies / currency metadata | Not implemented | P2 |
| Currencies | FX conversion, rate provenance, historical rates | Not implemented | P2 |
| Currencies | Currency-aware settlements and reporting | Not implemented | P2 |
| Collaboration | Push/email notifications and payment reminders | Not implemented | P2 |
| Collaboration | Share balance summaries and exports | Not implemented | P2 |
| Reports | Spending totals, charts, trends, budgets | Not implemented | P2/P3 |
| Data | Spreadsheet/CSV export and account backup | Not implemented | P2 |
| Receipts | Attach receipt images | Not implemented | P3 |
| Receipts | Scan receipts and correct detected items | Not implemented | P3 |
| Receipts | Item-level assignment; tax, tip, discounts | Not implemented | P3 |
| Personalization | Saved default split proportions | Not implemented | P3 |
| Offline | Offline expense capture, queue and conflict-safe sync | Not implemented | P3 |
| Platforms | Android and iOS via Expo, plus a web experience | Partial (Expo setup, no validated cross-platform parity) | P4 |
| Platforms | Light/dark/system theme setting | Code present | Maintain, regression-test |
| Platforms | Localization and accessibility | Not implemented | P4 |
| Integrations | External payment handoffs and verification | Not implemented | P4 |
| Integrations | Consented card/bank transaction import | Not implemented | P4 |
| Quality | Automated CI, executable unit/integration tests, release gates | Partial (test-looking files, no test script or CI runs) | P0 |

The inventory covers the core, collaboration, convenience, and advanced feature families. Specific provider integrations may be geographically restricted, require compliance reviews, or depend on external APIs and pricing; they are **not** launch prerequisites for the free expense tracker.

## P0 - Reliability and shipping foundation

**Tracker:** [#13](https://github.com/aniket-r2Dev2/splitYourBills/issues/13) | **Priority:** Blocker | **Status:** Planned

1. Align SQL schemas and API contracts. In particular, `supabase/schema.sql` defines `settlements`, but `src/api/settlements.ts` and `src/api/debtSimplification.ts` use `settlement_transactions`. Decide on one canonical table and migrate data safely.
2. Include settlements in net balance computation. Make partial payments, edits and repeats idempotent; reconcile group totals exactly in integer minor units.
3. Wire `EditExpenseModal` and deletion into `GroupDetailScreen`; replace placeholder alerts. Add real undo/restore only with a documented schema and retention policy.
4. Fix equal split rounding (10.00 divided by three must allocate 3.34 + 3.33 + 3.33), invalid dates, stale-member validation, and atomic expense/payer/split writes.
5. Tighten RLS; `supabase/schema.sql` currently permits **any authenticated user** to read `group_members`. Add same-group authorization checks, multi-user negative tests, and proper migration ordering.
6. Add real `test`, `lint`, `typecheck` and CI commands. Existing `src/__tests__` files are not enough without a configured runner and meaningful assertions. Test Android/iOS/web build surfaces as supported.
7. Fix README overclaims, stale source tree, and ambiguous duplicate `splitBills/` config only after confirming intended build structure.

**Exit criteria:** Clean install, deterministic CI, zero unauthorized cross-group reads/writes, no unbalanced expenses or duplicate settlement application, and a documented real two-account smoke test.

## P1 - All core collaboration and splitting methods

**Tracker:** [#14](https://github.com/aniket-r2Dev2/splitYourBills/issues/14) | **Status:** Planned

- Group invite/join by email and link; pending and unregistered members; create/manage/remove members; group rename/archive/delete and safe member departure.
- Friends and non-group two-person expense flows, global balances, group-specific debt simplification control.
- Exact, equal, percentage, share and adjustment splitting; supports multiple payers, selected participants, family shares, zero allocation where valid, and reimbursements.
- Show a clear calculation preview before saving, including how rounding was distributed.

**Exit criteria:** Two invited accounts can share a group, enter expenses in every split mode, and settle correctly. No split differs from total by even one minor currency unit.

## P2 - Daily-use parity and transparency

**Tracker:** [#15](https://github.com/aniket-r2Dev2/splitYourBills/issues/15) | **Status:** Planned

- Recurring expenses (monthly rent/utilities), edits that affect future occurrences only, cancellation, idempotency, timezones.
- Expense categories, notes, quick-add defaults, searchable and filterable timeline; recent activity, comments, edit history.
- Push/email notifications, per-user preferences, due reminders and non-intrusive digest choices.
- Transaction currency selection, broad ISO-4217 currency support, stored conversion rates, amount formatting, currency-specific netting and safe conversions.
- CSV exports, backup/import compatibility plan, data portability, simple spending summaries, and global owed/owing overview.

**Exit criteria:** A recurring item is never generated twice, conversions display the applied rate and timestamp, and every export and notification is authorization-scoped.

## P3 - Advanced expense intelligence and offline reliability

**Tracker:** [#16](https://github.com/aniket-r2Dev2/splitYourBills/issues/16) | **Status:** Planned

- Receipt uploads with secure storage and lifecycle policy; optional OCR with manual correction.
- Itemization per person including shared items, taxes, tips, service charges, discounts and refunds with precise rounding.
- Charts, expense categories, spending trends, budgets and saved default split configurations.
- Offline-first drafts, queued mutations, retry/backoff, sync status, conflict management and real-time updates.

**Exit criteria:** Correct totals to the smallest currency unit, no leaked receipts, no lost edits or duplicate expense creation after reconnecting.

## P4 - Broad platform support and regional integrations

**Tracker:** [#17](https://github.com/aniket-r2Dev2/splitYourBills/issues/17) | **Status:** Planned

- Responsive web, iOS and Android feature consistency; accessible controls, screen reader labels, input handling, localization.
- Payment initiation links or integrations where available, including UPI handoff options for India. Never mark an external transfer as paid based only on opening a payment app.
- Optional consented bank/card transaction import with review, deduplication and deletion controls. Gate by availability and regulatory requirements.
- Account management, data export/deletion, security and performance monitoring, deployment pipelines and store release checks.

**Exit criteria:** Supported clients work in production smoke tests, personal data can be exported/deleted, and external integrations operate only with explicit consent and verified state.

## Engineering rules for each feature PR

1. Link the relevant epic and define observable acceptance criteria; split large work into reviewable child PRs.
2. Add database migrations and RLS tests **before** shipping client code that needs a changed schema.
3. Keep calculations deterministic in integer minor units; never infer a completed settlement without confirmed persistence.
4. Verify access using two real test accounts in different groups; cover denial paths as well as success paths.
5. Provide unit tests, meaningful assertions, E2E/manual smoke steps, screenshots for UI work, and exact-head CI results.
6. Only merge when CI passes, migrations are reversible or documented, and the feature is demonstrated working end to end.
7. Keep feature/docs branding original; do not copy source code, assets, screenshots or protected design elements from other products.

## Suggested implementation order

1. **Next:** Settlement schema/ledger integrity and verified balance recalculation.
2. Then: Expense edit/delete integration and deterministic equal-split rounding.
3. Then: CI/test tooling and multi-account authorization regression tests.
4. Then: Group invitation and member-management flows.
5. Then: Percentage/share splitting and one-to-one balances.
6. Then: Recurring expenses, search/notifications and currency support.
7. Finally: Receipts, analytics, offline sync, integrations and platform polish.

Review this sequence as soon as P0 uncovers production-blocking defects; correctness and security take precedence over feature breadth.
