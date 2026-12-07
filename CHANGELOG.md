# Changelog

Notable changes to the frontend.

## Unreleased

### Added
- Wallet connect via Freighter, shared across the app through
  `WalletContext`.
- A typed `payrollVault.ts` client covering every `payroll_vault`
  method, building/simulating/signing/submitting/polling each call
  through `lib/contract.ts` against the real `stellar-sdk` runtime.
- A typed `api.ts` client for every `treasury-router` read route,
  paginated consistently (`{items, total}`-shaped pages).
- Six pages: home, employer dashboard, employee dashboard, admin
  panel, a public directory, and a public event log - each wired to
  real contract calls / real API requests, not stubs.
- `useAsyncAction`, a small pending/error wrapper every mutating
  button is built on, so error handling is consistent everywhere
  instead of ad hoc per page.

### Fixed
- `next.config.mjs` used `module.exports` in an otherwise-ESM (`.mjs`)
  file, which would have crashed at runtime.
- `lib/stellar.ts` was written against a `getAddress()` API that
  doesn't exist on the real `@stellar/freighter-api`; rewritten
  against its actual `isConnected`/`isAllowed`/`setAllowed`/
  `getPublicKey` surface.
- The employer and employee pages flashed their "not registered"
  state before the first fetch resolved, because `null` meant both
  "haven't checked yet" and "checked, not registered"; a separate
  `loading` state fixed the flash.
- Vitest's mock call history wasn't cleared between tests in the same
  file by default, which silently corrupted any
  `toHaveBeenCalledTimes` assertion in a later test; fixed with
  `clearMocks: true` in `vitest.config.mts`.

### Known limitations
- No end-to-end tests against a live Freighter extension or a real
  Soroban RPC endpoint; `scval.ts`/`contract.ts`/`payrollVault.ts` are
  tested against the real `stellar-sdk` runtime instead, with the
  network layer mocked.
- Amounts in the UI are typed as plain decimal USDC strings rather
  than a numeric input type, to stay precise at `i128` scale.
