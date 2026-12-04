# Splitlume

![Splitlume mark](assets/brand/splitlume.svg)

**Split expenses. Keep life simple.**

Splitlume is a work-in-progress, privacy-first shared-expense tracker. The new direction is a responsive local-first web app and native mobile clients, without mandatory server authentication or paid services.

Target website: https://splitlume.heyaniket.com (planned, not deployed).

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the complete feature inventory, architecture, milestones, acceptance criteria and release gates.

| Priority | Milestone | Tracker |
| --- | --- | --- |
| P0 | Brand, CI, shared ledger, encrypted local vault, responsive web MVP and deployment | #13 |
| P1 | Groups, friends, flexible splits and portable sharing | #14 |
| P2 | Recurring bills, search, reminders, currencies and exports | #15 |
| P3 | Receipts, analytics and authenticated offline exchange | #16 |
| P4 | Native parity, accessibility and optional integrations | #17 |

## Current implementation

The existing Expo/React Native and Supabase prototype remains in the repository pending a verified local-first migration. It has group and expense screens, authentication, split and balance code, and theme settings. It is not production-ready: edit/delete actions are unwired, settlement API and schema disagree, rounding needs correction, and automated app checks are not established.

The new web app and encrypted vault are planned, not implemented. Local data and automatic multi-device collaboration are different: explicit backup and exchange will precede optional peer-to-peer sync.

## Legacy development

Install dependencies with `npm ci` and start Expo with `npm start`. The prototype requires its existing Supabase configuration; never commit credentials. See [TESTING_GUIDE.md](TESTING_GUIDE.md) for legacy manual testing guidance. Do not use the prototype with sensitive production data.

## Contributions

Use small PRs linked to roadmap issues. Include real tests, security and accessibility evidence, and exact-head CI results. Do not merge until applicable checks pass.

## License

See [LICENSE](LICENSE).
