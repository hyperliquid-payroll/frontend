# Hyper-Liquid Payroll — frontend

Autonomous Cross-Border Treasury & Yield-Streaming Protocol

## Overview

Employers deposit USDC into a Soroban vault that routes idle treasury capital into Stellar-native yield sources (Blend lending pools, tokenized T-bills). Employee balances accrue per ledger close (~5s). On withdrawal, SEP-24/SEP-31 anchors and Stellar's path-payment engine unwrap accrued yield-bearing shares and settle in the worker's local currency (NGNC, ARST, etc.) straight to mobile money or bank rails.

This repo is the web client: wallet connect (Freighter), contract interaction
against `payroll_vault`, and the account/withdrawal UI.

## Stack

- Next.js 14 (App Router) + TypeScript
- `@stellar/stellar-sdk`, `@stellar/freighter-api`

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Status

Boilerplate scaffold — wallet connect and contract calls in
`src/lib/stellar.ts` are stubs pending the `payroll_vault` ABI.
