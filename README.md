# Hyper-Liquid Payroll — frontend

Autonomous Cross-Border Treasury & Yield-Streaming Protocol

## Overview

Employers deposit USDC into `payroll_vault`, idle balance can earn yield,
and employees stream a salary they can claim and withdraw to their local
currency at any time. This is the web client: wallet connect (Freighter),
direct contract calls against `payroll_vault`, and the read model served
by `treasury-router` (the backend).

## Pages

| Route | Who | What |
|---|---|---|
| `/` | anyone | Landing page, role selection. |
| `/employer` | employer | Register, deposit, manage employees, allocate/divest yield. |
| `/employee` | employee | View stream + estimated claimable, claim, start/track SEP-24 withdrawals. |
| `/admin` | vault admin | Pause, fee config, yield pool config, admin transfer. |
| `/directory` | anyone | Public, paginated list of every indexed employer and employee. |
| `/events` | anyone | Public raw indexed event log from the backend. |

## Architecture

```
src/
  lib/
    config.ts        Env config
    stellar.ts        Freighter connect/sign
    scval.ts          ScVal <-> plain JS value conversions
    contract.ts       Generic build/simulate/sign/submit/poll for any contract call
    payrollVault.ts    Typed client: every payroll_vault method, by name
    api.ts            treasury-router (backend) REST client
    format.ts         stroops <-> decimal string (BigInt-only; i128 exceeds float precision)
  context/WalletContext.tsx   Connected address + connect/disconnect, shared via context
  hooks/useAsyncAction.ts     pending/error wrapper around an async handler
  components/                 AddressDisplay, AmountField, EmployeeTable, StatusBadge, ...
  app/                        Next.js App Router pages (see table above)
```

Contract calls (`payrollVault.ts`) go straight from the browser to Soroban
RPC, signed by the connected Freighter wallet - this app never holds a
key. Everything else (balances, employee lists, event history,
withdrawals) is read from `treasury-router`'s indexed view, which lags
the chain by about one poll interval.

## Getting started

```bash
npm install
cp .env.example .env.local   # set the contract id and backend URL
npm run dev
```

```bash
npm test                          # Vitest unit/component/page tests
npx tsc --noEmit
npm run lint
npm run build
```

## Status

Implemented: wallet connect, the full `payroll_vault` client (every
method, including the admin surface), the `treasury-router` API client,
and all six pages, each exercising real contract calls / real API
requests - not stubs. Every page's data-loading path and every button's
action (including error paths) has a test driving it end-to-end against
mocked `lib/api`/`lib/payrollVault`, not just its sub-components in
isolation.

Known limitations: amounts in the UI are typed as plain decimal USDC
(see `lib/format.ts`); the SEP-24 withdrawal flow depends on the
backend's `ANCHOR_AUTH_TOKEN` being configured (SEP-10 isn't
implemented - see `backend/README.md`). No end-to-end tests against a
live Freighter extension or a real Soroban RPC endpoint; the SDK/RPC
wrapper layers (`scval.ts`, `contract.ts`, `payrollVault.ts`) are
tested against the real `stellar-sdk` runtime instead.
